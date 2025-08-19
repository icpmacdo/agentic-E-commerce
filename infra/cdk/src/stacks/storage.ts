import { Stack, StackProps, aws_s3 as s3, Duration } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class StorageStack extends Stack {
  public readonly buckets: { agents: s3.Bucket; uploads: s3.Bucket };

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    const agents = new s3.Bucket(this, 'AgentsBucket', { versioned: true });
    const uploads = new s3.Bucket(this, 'UploadsBucket', { lifecycleRules: [{ expiration: Duration.days(7) }] as any });
    this.buckets = { agents, uploads };
  }
}
