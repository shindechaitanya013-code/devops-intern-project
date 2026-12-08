# Setup Guide: Jenkins on AWS EC2

## 1. AWS
1. Create an S3 bucket (globally unique name).
2. Create an IAM role for EC2 with S3 access (`AmazonS3FullAccess` for learning; use least privilege in production).
3. Launch an Ubuntu 24.04 free-tier EC2 instance and attach the IAM role (Advanced details -> IAM instance profile).
4. Security group inbound rules: SSH 22 (your IP), Jenkins 8080, Dev app 3001, Prod app 3002.

## 2. Server
```bash
# Swap (small instances need it for Jenkins)
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile

# Docker, Java, AWS CLI
sudo apt update && sudo apt install -y docker.io fontconfig openjdk-17-jre curl
sudo snap install aws-cli --classic
sudo systemctl enable --now docker

# Jenkins (check jenkins.io for the current repo key if this URL has changed)
sudo wget -O /etc/apt/keyrings/jenkins-keyring.asc https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key
echo "deb [signed-by=/etc/apt/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list
sudo apt update && sudo apt install -y jenkins

# Allow Jenkins to run Docker
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```
Open `http://<EC2-IP>:8080`, unlock with `sudo cat /var/lib/jenkins/secrets/initialAdminPassword`, install suggested plugins.

## 3. Jenkins
1. Add credentials: Manage Jenkins -> Credentials -> Global -> "Username with password", **ID = `dockerhub`** (use a Docker Hub access token as the password).
2. Edit `DOCKERHUB_USER` and `S3_BUCKET` at the top of the `Jenkinsfile`, then commit and push.
3. New Item -> Pipeline -> "Pipeline script from SCM" -> Git -> this repo, branch `main`.
4. Build Now. Click "Deploy" at the approval step to release to Prod.

## 4. Webhook
GitHub repo -> Settings -> Webhooks -> payload URL `http://<EC2-IP>:8080/github-webhook/`, content type `application/json`.
In the Jenkins job, enable "GitHub hook trigger for GITScm polling".

## Troubleshooting
| Error | Fix |
|---|---|
| `permission denied` on docker | `sudo usermod -aG docker jenkins`, then restart Jenkins |
| `aws: command not found` | Install via snap, restart Jenkins |
| `Unable to locate credentials` | Attach the IAM role to the EC2 instance |
| Webhook timeout | Open port 8080 in the security group |
| Jenkins slow or crashing | Add the swap file |

## Cleanup
Terminate the EC2 instance and delete the S3 bucket when finished to avoid charges.
