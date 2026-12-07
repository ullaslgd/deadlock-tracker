def runCmd(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

pipeline {
    agent any

    parameters {
        choice(
            name: 'DEPLOY_TARGET',
            choices: ['docker-compose', 'kubernetes', 'none'],
            description: 'Where to deploy the built Deadlock Codex image'
        )
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        IMAGE_NAME = 'deadlock-codex'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
        DATABASE_URL = 'postgresql://deadlock:deadlock_dev_password@localhost:5432/deadlock_codex'
        DIRECT_URL   = 'postgresql://deadlock:deadlock_dev_password@localhost:5432/deadlock_codex'
        APP_URL = 'http://localhost:3000'
        NEXT_TELEMETRY_DISABLED = '1'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Prisma Generate') {
            steps {
                runCmd('npm ci')
                runCmd('npx prisma generate')
            }
        }

        stage('Typecheck & Lint') {
            steps {
                runCmd('node ./node_modules/typescript/bin/tsc --noEmit')
                runCmd('node ./node_modules/eslint/bin/eslint.js src')
            }
        }

        stage('Docker Build') {
            steps {
                runCmd("docker build -t ${IMAGE_NAME}:${IMAGE_TAG} -t ${IMAGE_NAME}:latest .")
            }
        }

        stage('Validate Configs') {
            steps {
                runCmd('docker compose config --quiet')
                script {
                    if (isUnix()) {
                        sh 'kubectl kustomize k8s/ > /dev/null'
                    } else {
                        bat 'kubectl kustomize k8s/ > NUL'
                    }
                }
            }
        }

        stage('Deploy (Docker Compose)') {
            when {
                allOf {
                    expression { return params.DEPLOY_TARGET == 'docker-compose' }
                    anyOf {
                        branch 'main'
                        branch 'master'
                        expression { return env.BRANCH_NAME == null }
                    }
                }
            }
            steps {
                runCmd('docker compose up -d postgres')
                runCmd('npx prisma migrate deploy || npx prisma db push')
                runCmd('docker compose up -d --no-build web')
            }
        }

        stage('Deploy (Kubernetes)') {
            when {
                allOf {
                    expression { return params.DEPLOY_TARGET == 'kubernetes' }
                    anyOf {
                        branch 'main'
                        branch 'master'
                        expression { return env.BRANCH_NAME == null }
                    }
                }
            }
            steps {
                runCmd('kubectl apply -f k8s/')
                runCmd('kubectl rollout status deployment/postgres -n deadlock-codex --timeout=120s')
                runCmd('kubectl rollout status deployment/deadlock-web -n deadlock-codex --timeout=120s')
            }
        }
    }

    post {
        success {
            echo "Deadlock Codex pipeline succeeded: ${IMAGE_NAME}:${IMAGE_TAG}"
        }
        failure {
            echo "Deadlock Codex pipeline failed on build #${env.BUILD_NUMBER}"
        }
        always {
            runCmd('docker image prune -f')
        }
    }
}
