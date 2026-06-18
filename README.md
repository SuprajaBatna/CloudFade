# ☁️ Cloud-Based Self-Expiring Data Platform

A cloud-native platform that automates data lifecycle management by enforcing self-expiring policies across multiple cloud providers. The system enables organizations to define retention rules, automate archival or deletion, maintain compliance, and reduce storage costs through centralized policy governance.

---

## 📌 Overview

Managing data across cloud environments is challenging due to increasing storage volumes, security requirements, and regulatory compliance obligations. Traditional cloud storage systems often retain data indefinitely, resulting in:

- Increased storage costs
- Compliance risks
- Security vulnerabilities
- Manual lifecycle management overhead

The Cloud-Based Self-Expiring Data Platform addresses these challenges by allowing users to define expiration policies that automatically archive or delete data when retention periods expire.

---

## 🚀 Key Features

### 🔹 Policy Management
- Create and manage lifecycle policies
- Define retention duration and expiration rules
- Configure actions such as:
  - Delete
  - Archive
- Centralized policy repository

### 🔹 Approval & Governance Workflow
- Human-in-the-loop approval process
- Role-Based Access Control (RBAC)
- Policy review and validation
- Governance and compliance enforcement

### 🔹 Policy Translation Engine
- Converts generic policies into cloud-specific configurations
- Supports:
  - AWS S3 Lifecycle Rules
  - Azure Blob Storage Lifecycle Management
  - Google Cloud Storage Lifecycle Policies

### 🔹 Cloud Execution & Monitoring
- Deploy policies automatically to cloud providers
- Track execution status
- Monitor compliance and lifecycle operations

### 🔹 Audit Logging
- Complete audit trail of:
  - Policy creation
  - Approvals
  - Executions
  - Deletions
- Supports regulatory reporting and compliance verification

### 🔹 Security
- Secure authentication and authorization
- Role-Based Access Control (RBAC)
- Encrypted communication
- Secure credential management

---

## 🏗️ System Architecture

```text
┌─────────────────────┐
│     Frontend UI     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│    Policy API       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Policy Service     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Policy Repository   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Approval Workflow   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Translation Engine  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Cloud Adapters      │
│ AWS | Azure | GCP   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Monitoring & Audit  │
└─────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Tailwind CSS
- JavaScript

### Backend
- FastAPI
- Python

### Database
- DynamoDB

### Cloud Services
- AWS S3
- Microsoft Azure Blob Storage
- Google Cloud Storage (GCP)

### Security
- RBAC
- Audit Logging
- Secure API Authentication

---

## ⚙️ Workflow

1. User creates a lifecycle policy.
2. Policy is validated.
3. Policy enters governance approval workflow.
4. Approved policy is translated into cloud-specific configurations.
5. Cloud adapters deploy policies to target providers.
6. Monitoring service tracks execution.
7. Audit logs are generated.
8. Data is automatically archived or deleted upon expiration.

---

## 📊 Benefits

- Automated data expiration
- Reduced storage costs
- Improved security
- Regulatory compliance support
- Multi-cloud lifecycle management
- Centralized governance
- Enhanced transparency and auditability

---

## 🔐 Compliance Support

The platform helps organizations comply with:

- GDPR (General Data Protection Regulation)
- Data Retention Policies
- Cloud Governance Standards
- Organizational Compliance Requirements

---

## 📈 Future Enhancements

- AI-driven policy recommendations
- Multi-cloud analytics dashboard
- Blockchain-based audit verification
- Advanced compliance frameworks
- Automated anomaly detection
- Predictive storage optimization

---


## 🎯 Project Objective

To build a centralized cloud governance platform that automates data lifecycle management, enforces retention policies, and securely archives or deletes data across cloud providers while ensuring transparency, compliance, and auditability.

---

## 📄 License

This project is developed for academic and educational purposes as part of the Bachelor of Technology (B.Tech) curriculum at GMR Institute of Technology.
