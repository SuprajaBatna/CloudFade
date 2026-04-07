import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { PolicyService } from '../services/policy.service';
import { PrismaService } from '../services/prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard'; // need to implement this guard
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { PolicyDTO, PolicyStatus, CloudProvider, UserRole } from '@repo/shared-types';

@ApiTags('policies')
@Controller('policies')
export class PolicyController {
    constructor(
        private readonly policyService: PolicyService,
        private readonly prisma: PrismaService,
        @InjectQueue('expiry') private expiryQueue: Queue
    ) { 
        console.log('PolicyController instantiated');
    }

    @Post('mock')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    async mockPolicies(@Request() req) {
        const mockPolicies = [
            { name: 'S3 Unencrypted Object Retention', description: 'Automatically deletes unencrypted objects after a grace period.', provider: CloudProvider.AWS, status: PolicyStatus.ACTIVE, rules: { type: 'RETAIN', days: 0 } },
            { name: 'EC2 Orphaned Snapshot Cleanup', description: 'Removes old snapshots that are no longer associated with AMIs.', provider: CloudProvider.AWS, status: PolicyStatus.ACTIVE, rules: { type: 'DELETE', unusedDays: 30 } },
            { name: 'IAM Inactive User Key Rotation', description: 'Deactivates access keys not used for 90 days.', provider: CloudProvider.AWS, status: PolicyStatus.ACTIVE, rules: { type: 'DEACTIVATE', days: 90 } }
        ];

        for (const mp of mockPolicies) {
            const policy = await this.policyService.create({ ...mp, createdBy: req.user.userId });
            const expiryDate = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes from now
            
            await this.prisma.expiryMetadata.create({
                data: {
                    policyId: policy.id as string,
                    expiryDate,
                    autoDelete: true,
                    resourceId: `mock-aws-resource/policies/${policy.id}`
                }
            });

            await this.expiryQueue.add(
                'expire-policy',
                { policyId: policy.id, resourceId: `mock-aws-resource/policies/${policy.id}` },
                { delay: 2 * 60 * 1000, jobId: `expire-${policy.id}` }
            );
        }
        return { success: true, message: 'Mock AWS policies generated with 2-minute auto-deletion.' };
    }

    @Post('test')
    // @UseGuards() // Temporarily removed
    testEndpoint(@Request() req) {
        return { success: true, message: 'Test endpoint working.' };
    }

    @Post('seed-defaults')
    @UseGuards() // Temporarily disabled for testing
    async seedDefaults() {
        const defaultPolicies = [
            // AWS Policies
            {
                name: 'S3 Unencrypted Object Retention',
                description: 'Automatically deletes unencrypted S3 objects after a grace period.',
                provider: CloudProvider.AWS,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'RETAIN', days: 7 }
            },
            {
                name: 'EC2 Orphaned Snapshot Cleanup',
                description: 'Removes old EBS snapshots that are no longer associated with AMIs.',
                provider: CloudProvider.AWS,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 30 }
            },
            {
                name: 'IAM Inactive User Key Rotation',
                description: 'Deactivates access keys not used for 90 days.',
                provider: CloudProvider.AWS,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'DEACTIVATE', days: 90 }
            },
            {
                name: 'RDS Unencrypted Database Cleanup',
                description: 'Identifies and flags unencrypted RDS instances.',
                provider: CloudProvider.AWS,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'FLAG', severity: 'HIGH' }
            },
            // GCP Policies
            {
                name: 'GCS Public Bucket Detection',
                description: 'Detects GCS buckets with public access permissions.',
                provider: CloudProvider.GCP,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'FLAG', severity: 'CRITICAL' }
            },
            {
                name: 'Compute Engine Disk Cleanup',
                description: 'Removes unattached persistent disks older than 30 days.',
                provider: CloudProvider.GCP,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 30 }
            },
            {
                name: 'BigQuery Dataset Encryption',
                description: 'Ensures all BigQuery datasets have encryption enabled.',
                provider: CloudProvider.GCP,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'ENCRYPT', algorithm: 'AES256' }
            },
            // Azure Policies
            {
                name: 'Storage Account Encryption',
                description: 'Ensures all Azure Storage accounts have encryption enabled.',
                provider: CloudProvider.AZURE,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'ENCRYPT', algorithm: 'AES256' }
            },
            {
                name: 'VM Disk Cleanup',
                description: 'Removes unattached managed disks older than 45 days.',
                provider: CloudProvider.AZURE,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 45 }
            },
            {
                name: 'Key Vault Access Policies',
                description: 'Ensures proper access policies are set for Key Vaults.',
                provider: CloudProvider.AZURE,
                status: PolicyStatus.ACTIVE,
                rules: { type: 'VALIDATE', requiredPermissions: ['get', 'list'] }
            }
        ];

        const createdPolicies = [];
        for (const policyData of defaultPolicies) {
            try {
                const policy = await this.policyService.create({
                    ...policyData,
                    createdBy: 'system' // System-generated default policies
                });
                createdPolicies.push(policy);
            } catch (error) {
                console.error(`Failed to create policy ${policyData.name}:`, error);
            }
        }

        return {
            success: true,
            message: `Successfully seeded ${createdPolicies.length} default policies`,
            policies: createdPolicies
        };
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    async create(@Body() createPolicyDto: any, @Request() req) {
        // Attach user ID from JWT
        return this.policyService.create({ ...createPolicyDto, createdBy: req.user.userId });
    }

    @Get()
    @UseGuards() // Temporarily disabled for testing
    async findAll() {
        return this.policyService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.policyService.findOne(id);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    async update(@Param('id') id: string, @Body() updatePolicyDto: any) {
        return this.policyService.update(id, updatePolicyDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    async remove(@Param('id') id: string) {
        return this.policyService.delete(id);
    }
}
