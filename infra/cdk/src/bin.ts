#!/usr/bin/env node
import 'dotenv/config';
import { App } from 'aws-cdk-lib';
import { CoreStack } from './stacks/core';
import { StorageStack } from './stacks/storage';
import { EdgeStack } from './stacks/edge';

const app = new App();
const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION };

const core = new CoreStack(app, 'AgenticCore', { env });
const storage = new StorageStack(app, 'AgenticStorage', { env });
new EdgeStack(app, 'AgenticEdge', { env, buckets: storage.buckets });

