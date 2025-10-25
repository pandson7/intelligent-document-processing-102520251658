#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { IntelligentDocumentProcessingStack } from '../lib/infrastructure-stack';

const app = new cdk.App();
new IntelligentDocumentProcessingStack(app, 'IntelligentDocumentProcessingStack-102520251658', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});