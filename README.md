# Real-time Order Processing System

A backend-focused project designed to help you learn modern data streaming and integration technologies: **Kafka, Debezium, MySQL, MongoDB, Elasticsearch, and Apache Flink** (optional). The goal is to simulate a scalable e-commerce backend, where order, inventory, and analytics data are reliably propagated through microservices and real-time pipelines.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Core Features](#core-features)
- [Technical Stack](#technical-stack)
- [Setup Instructions](#setup-instructions)
- [Learning Outcomes](#learning-outcomes)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

This repository implements a robust backend for a mock e-commerce platform.  
You’ll build and connect microservices leveraging CDC, event streaming, document and search databases, and optional stream processing for real-time analytics.

---

## Problem Statement

The e-commerce system faces data silos, delayed analytics, and unreliable inventory management due to slow, inconsistent integration between the primary database (MySQL), document store (MongoDB), and search engine (Elasticsearch). This project implements an event-driven architecture to ensure all data is automatically and instantly synchronized, providing accurate real-time visibility and powerful search capabilities.

---

## Core Features

- **Order Management REST API**:  
  - Create, update, and retrieve orders; store in MySQL.
- **Change Data Capture (Debezium)**:  
  - Monitors MySQL for changes; streams events to Kafka.
- **Kafka Event Backbone**:  
  - Decouples services and provides reliable async data flow.
- **Real-time Sync Consumers**:  
  - Write services to sync Kafka streams into MongoDB and Elasticsearch.
- **Search API**:  
  - Fast search endpoints powered by Elasticsearch.
- **Inventory Consistency**:  
  - Reflects all stock changes in real time across systems.
- **(Optional) Real-Time Analytics**:  
  - Use Apache Flink to process Kafka streams for dashboards and anomaly detection.

---

## Technical Stack

- **MySQL**: Primary data store (orders, inventory).
- **Debezium**: Change Data Capture (CDC) agent for MySQL.
- **Kafka**: Distributed event streaming platform.
- **MongoDB**: Denormalized customer/order documents.
- **Elasticsearch**: Full-text and analytic search.
- **Apache Flink (optional)**: Stream processing for real-time analytics.
- **API Layer**: Simple REST API (Node.js, Python, or Java).

---
