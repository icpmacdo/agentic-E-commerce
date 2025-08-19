import { Stack, StackProps, aws_cloudfront as cf, aws_s3 as s3 } from 'aws-cdk-lib';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import { Construct } from 'constructs';

export class EdgeStack extends Stack {
  constructor(scope: Construct, id: string, props: StackProps & { buckets: { agents: s3.Bucket; uploads: s3.Bucket } }) {
    super(scope, id, props);
    new cf.Distribution(this, 'AgentsCdn', {
      defaultBehavior: {
        origin: new origins.S3Origin(props.buckets.agents),
      },
    });
  }
}
