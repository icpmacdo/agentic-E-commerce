import { Stack, StackProps, aws_ec2 as ec2, aws_rds as rds, aws_elasticache as elasticache } from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class CoreStack extends Stack {
  public readonly vpc: ec2.Vpc;
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    this.vpc = new ec2.Vpc(this, 'Vpc', { maxAzs: 2 });

    new rds.DatabaseInstance(this, 'Postgres', {
      vpc: this.vpc,
      engine: rds.DatabaseInstanceEngine.postgres({ version: rds.PostgresEngineVersion.VER_15 }),
      instanceType: new ec2.InstanceType('t3.micro'),
      allocatedStorage: 20,
      publiclyAccessible: false,
      multiAz: false,
    });

    new elasticache.CfnCacheCluster(this, 'Redis', {
      cacheNodeType: 'cache.t3.micro',
      engine: 'redis',
      numCacheNodes: 1,
    });
  }
}

