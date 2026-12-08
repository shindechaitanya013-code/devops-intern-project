pipeline {
    agent any

    environment {
        // >>> CHANGE THESE VALUES <<<
        DOCKERHUB_USER = 'chaitanya0417'
        S3_BUCKET      = 'chaitanya0417-cicd-artifacts'
        AWS_DEFAULT_REGION = 'ap-southeast-2'
        APP_PORT       = '3000'      // the port your index.js listens on
        HEALTH_PATH    = '/health'   // your health-check route

        IMAGE_NAME = "${DOCKERHUB_USER}/devops-internproject"
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('Install & Test') {
            steps {
                // Runs inside a Node container, so Node is not needed on the server
                sh '''
                    docker run --rm -v "$PWD":/app -w /app node:20-alpine \
                        sh -c "npm install && npm test --if-present"
                '''
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t $IMAGE_NAME:$IMAGE_TAG -t $IMAGE_NAME:latest .'
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_PASS')]) {
                    sh '''
                        echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
                        docker push $IMAGE_NAME:$IMAGE_TAG
                        docker push $IMAGE_NAME:latest
                    '''
                }
            }
        }

        stage('Archive Build to S3') {
            steps {
                // Uses the IAM role attached to the EC2 instance (no access keys stored)
                sh '''
                    tar --exclude=node_modules --exclude=.git -czf /tmp/build-$IMAGE_TAG.tar.gz .
                    aws s3 cp /tmp/build-$IMAGE_TAG.tar.gz s3://$S3_BUCKET/builds/build-$IMAGE_TAG.tar.gz
                    rm -f /tmp/build-$IMAGE_TAG.tar.gz
                '''
            }
        }

        stage('Deploy to Dev') {
            steps {
                sh '''
                    docker rm -f app-dev || true
                    docker run -d --name app-dev -p 3001:$APP_PORT -e APP_ENV=dev $IMAGE_NAME:$IMAGE_TAG
                    sleep 5
                    curl -f http://localhost:3001$HEALTH_PATH
                '''
            }
        }

        stage('Approve Production Deploy') {
            steps {
                input message: 'Dev looks good. Deploy to Production?', ok: 'Deploy'
            }
        }

        stage('Deploy to Prod') {
            steps {
                sh '''
                    docker rm -f app-prod || true
                    docker run -d --name app-prod -p 3002:$APP_PORT -e APP_ENV=prod $IMAGE_NAME:$IMAGE_TAG
                    sleep 5
                    curl -f http://localhost:3002$HEALTH_PATH
                '''
            }
        }
    }

    post {
        success { echo "Pipeline succeeded: build ${IMAGE_TAG} deployed." }
        failure { echo "Pipeline failed. Check the stage logs above." }
    }
}
