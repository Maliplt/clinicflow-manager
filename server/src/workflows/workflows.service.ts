import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Workflow, WorkflowDocument } from './schemas/workflow.schema';
import { PatientWorkflow, PatientWorkflowDocument, PatientWorkflowStatus, StepStatus } from './schemas/patient-workflow.schema';
import { CreateWorkflowDto, UpdateWorkflowDto, CreatePatientWorkflowDto, UpdateStepStatusDto, AssignStepDto } from './dto/workflow.dto';

@Injectable()
export class WorkflowsService {
  constructor(
    @InjectModel(Workflow.name)
    private workflowModel: Model<WorkflowDocument>,
    @InjectModel(PatientWorkflow.name)
    private patientWorkflowModel: Model<PatientWorkflowDocument>,
  ) {}

  // =============================================
  // Workflow Template CRUD
  // =============================================

  async createWorkflow(createDto: CreateWorkflowDto): Promise<Workflow> {
    const existing = await this.workflowModel.findOne({ code: createDto.code.toUpperCase() });
    if (existing) {
      throw new ConflictException('Bu kod ile bir workflow zaten mevcut');
    }

    const workflow = new this.workflowModel({
      ...createDto,
      code: createDto.code.toUpperCase(),
    });
    return workflow.save();
  }

  async findAllWorkflows(query: { isActive?: boolean; page?: number; limit?: number } = {}) {
    const { isActive, page = 1, limit = 10 } = query;
    const filter: any = {};
    
    if (isActive !== undefined) {
      filter.isActive = isActive;
    }

    const [items, total] = await Promise.all([
      this.workflowModel
        .find(filter)
        .populate('steps.departmentId', 'name code color')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.workflowModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findWorkflowById(id: string): Promise<Workflow> {
    const workflow = await this.workflowModel
      .findById(id)
      .populate('steps.departmentId', 'name code color')
      .exec();
    
    if (!workflow) {
      throw new NotFoundException('Workflow bulunamadı');
    }
    return workflow;
  }

  async updateWorkflow(id: string, updateDto: UpdateWorkflowDto): Promise<Workflow> {
    const workflow = await this.workflowModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .populate('steps.departmentId', 'name code color')
      .exec();
    
    if (!workflow) {
      throw new NotFoundException('Workflow bulunamadı');
    }
    return workflow;
  }

  async deleteWorkflow(id: string): Promise<void> {
    const result = await this.workflowModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Workflow bulunamadı');
    }
  }

  async getDefaultWorkflow(): Promise<Workflow | null> {
    return this.workflowModel.findOne({ isDefault: true, isActive: true }).exec();
  }

  // =============================================
  // Seed Default Workflows
  // =============================================

  async seedDefaultWorkflows(): Promise<{ created: number; existing: number }> {
    const defaultWorkflows = [
      {
        name: 'Standart Hasta Akışı',
        code: 'STD-FLOW',
        description: 'Havalimanından hastaneye standart hasta akışı',
        color: '#3B82F6',
        isDefault: true,
      },
      {
        name: 'Acil Hasta Akışı',
        code: 'EMERGENCY-FLOW',
        description: 'Acil durumlar için hızlı hasta akışı',
        color: '#EF4444',
      },
      {
        name: 'VIP Hasta Akışı',
        code: 'VIP-FLOW',
        description: 'VIP hastalar için özel akış',
        color: '#8B5CF6',
      },
    ];

    let created = 0;
    let existing = 0;

    for (const workflow of defaultWorkflows) {
      const exists = await this.workflowModel.findOne({ code: workflow.code });
      if (!exists) {
        await this.workflowModel.create(workflow);
        created++;
      } else {
        existing++;
      }
    }

    return { created, existing };
  }

  // =============================================
  // Patient Workflow Operations
  // =============================================

  async startPatientWorkflow(createDto: CreatePatientWorkflowDto, userId: string): Promise<PatientWorkflow> {
    const workflow = await this.workflowModel.findById(createDto.workflowId);
    if (!workflow) {
      throw new NotFoundException('Workflow bulunamadı');
    }

    // Check if patient already has an active workflow
    const existingActive = await this.patientWorkflowModel.findOne({
      patient: new Types.ObjectId(createDto.patientId),
      status: { $in: [PatientWorkflowStatus.Pending, PatientWorkflowStatus.InProgress] },
    } as any);

    if (existingActive) {
      throw new ConflictException('Bu hastanın zaten aktif bir iş akışı var');
    }

    // Create patient workflow with steps from template
    const patientWorkflow = new this.patientWorkflowModel({
      patient: new Types.ObjectId(createDto.patientId),
      workflow: new Types.ObjectId(createDto.workflowId),
      status: PatientWorkflowStatus.Pending,
      currentStepOrder: workflow.steps.length > 0 ? workflow.steps[0].order : 0,
      steps: workflow.steps.map(step => ({
        stepOrder: step.order,
        departmentId: step.departmentId,
        stepName: step.name,
        status: StepStatus.Pending,
      })),
      priority: createDto.priority || 3,
      notes: createDto.notes,
      createdBy: new Types.ObjectId(userId),
    });

    return patientWorkflow.save();
  }

  async findPatientWorkflows(query: {
    patientId?: string;
    status?: string;
    departmentId?: string;
    assignedTo?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const { patientId, status, departmentId, assignedTo, page = 1, limit = 10 } = query;
    const filter: any = {};

    if (patientId) {
      filter.patient = new Types.ObjectId(patientId);
    }
    if (status) {
      filter.status = status;
    }
    if (departmentId) {
      filter['steps.departmentId'] = new Types.ObjectId(departmentId);
    }
    if (assignedTo) {
      filter['steps.assignedTo'] = new Types.ObjectId(assignedTo);
    }

    const [items, total] = await Promise.all([
      this.patientWorkflowModel
        .find(filter)
        .populate('patient', 'firstName lastName identityNumber phone')
        .populate('workflow', 'name code color')
        .populate('steps.departmentId', 'name code color')
        .populate('steps.assignedTo', 'fullName email')
        .populate('createdBy', 'fullName')
        .sort({ priority: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.patientWorkflowModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findPatientWorkflowById(id: string): Promise<PatientWorkflow> {
    const patientWorkflow = await this.patientWorkflowModel
      .findById(id)
      .populate('patient')
      .populate('workflow')
      .populate('steps.departmentId', 'name code color')
      .populate('steps.assignedTo', 'fullName email avatar')
      .populate('createdBy', 'fullName')
      .exec();

    if (!patientWorkflow) {
      throw new NotFoundException('Hasta iş akışı bulunamadı');
    }
    return patientWorkflow;
  }

  async getMyAssignedWorkflows(userId: string, query: { status?: string; page?: number; limit?: number } = {}) {
    const { status, page = 1, limit = 10 } = query;
    const filter: any = {
      'steps.assignedTo': new Types.ObjectId(userId),
    };

    if (status) {
      filter['steps.status'] = status;
    }

    const [items, total] = await Promise.all([
      this.patientWorkflowModel
        .find(filter)
        .populate('patient', 'firstName lastName identityNumber phone')
        .populate('workflow', 'name code color')
        .populate('steps.departmentId', 'name code color')
        .sort({ priority: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.patientWorkflowModel.countDocuments(filter),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getDepartmentWorkflows(departmentId: string, query: { status?: string; page?: number; limit?: number } = {}) {
    const { status, page = 1, limit = 10 } = query;
    const filter: any = {
      'steps.departmentId': new Types.ObjectId(departmentId),
    };

    // Get only workflows where current step is this department
    if (status) {
      filter['steps.status'] = status;
    }

    const [items, total] = await Promise.all([
      this.patientWorkflowModel
        .find(filter)
        .populate('patient', 'firstName lastName identityNumber phone')
        .populate('workflow', 'name code color')
        .populate('steps.departmentId', 'name code color')
        .populate('steps.assignedTo', 'fullName')
        .sort({ priority: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.patientWorkflowModel.countDocuments(filter),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async assignStep(workflowId: string, assignDto: AssignStepDto): Promise<PatientWorkflow> {
    const patientWorkflow = await this.patientWorkflowModel.findById(workflowId);
    if (!patientWorkflow) {
      throw new NotFoundException('Hasta iş akışı bulunamadı');
    }

    const stepIndex = patientWorkflow.steps.findIndex(s => s.stepOrder === assignDto.stepOrder);
    if (stepIndex === -1) {
      throw new BadRequestException('Adım bulunamadı');
    }

    patientWorkflow.steps[stepIndex].assignedTo = new Types.ObjectId(assignDto.userId) as any;
    patientWorkflow.steps[stepIndex].assignedAt = new Date();

    return patientWorkflow.save();
  }

  async acceptStep(workflowId: string, stepOrder: number, userId: string): Promise<PatientWorkflow> {
    const patientWorkflow = await this.patientWorkflowModel.findById(workflowId);
    if (!patientWorkflow) {
      throw new NotFoundException('Hasta iş akışı bulunamadı');
    }

    const stepIndex = patientWorkflow.steps.findIndex(s => s.stepOrder === stepOrder);
    if (stepIndex === -1) {
      throw new BadRequestException('Adım bulunamadı');
    }

    const step = patientWorkflow.steps[stepIndex];
    
    // Assign to current user if not assigned
    if (!step.assignedTo) {
      step.assignedTo = new Types.ObjectId(userId) as any;
      step.assignedAt = new Date();
    }

    step.acceptedAt = new Date();
    step.status = StepStatus.InProgress;
    step.startedAt = new Date();

    // Update workflow status
    if (patientWorkflow.status === PatientWorkflowStatus.Pending) {
      patientWorkflow.status = PatientWorkflowStatus.InProgress;
      patientWorkflow.startedAt = new Date();
    }

    return patientWorkflow.save();
  }

  async completeStep(workflowId: string, stepOrder: number, notes?: string): Promise<PatientWorkflow> {
    const patientWorkflow = await this.patientWorkflowModel.findById(workflowId);
    if (!patientWorkflow) {
      throw new NotFoundException('Hasta iş akışı bulunamadı');
    }

    const stepIndex = patientWorkflow.steps.findIndex(s => s.stepOrder === stepOrder);
    if (stepIndex === -1) {
      throw new BadRequestException('Adım bulunamadı');
    }

    const step = patientWorkflow.steps[stepIndex];
    step.status = StepStatus.Completed;
    step.completedAt = new Date();
    if (notes) step.notes = notes;

    // Calculate duration
    if (step.startedAt) {
      step.actualDuration = Math.round((new Date().getTime() - step.startedAt.getTime()) / 60000);
    }

    // Move to next step
    const nextStep = patientWorkflow.steps.find(s => s.stepOrder > stepOrder && s.status === StepStatus.Pending);
    if (nextStep) {
      patientWorkflow.currentStepOrder = nextStep.stepOrder;
    } else {
      // All steps completed
      patientWorkflow.status = PatientWorkflowStatus.Completed;
      patientWorkflow.completedAt = new Date();
      
      // Calculate total duration
      if (patientWorkflow.startedAt) {
        patientWorkflow.totalDuration = Math.round(
          (new Date().getTime() - patientWorkflow.startedAt.getTime()) / 60000
        );
      }
    }

    return patientWorkflow.save();
  }

  async getWorkflowStats() {
    const [
      totalActive,
      totalCompleted,
      avgDuration,
      byStatus,
    ] = await Promise.all([
      this.patientWorkflowModel.countDocuments({
        status: { $in: [PatientWorkflowStatus.Pending, PatientWorkflowStatus.InProgress] },
      }),
      this.patientWorkflowModel.countDocuments({ status: PatientWorkflowStatus.Completed }),
      this.patientWorkflowModel.aggregate([
        { $match: { status: PatientWorkflowStatus.Completed, totalDuration: { $gt: 0 } } },
        { $group: { _id: null, avgDuration: { $avg: '$totalDuration' } } },
      ]),
      this.patientWorkflowModel.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    return {
      totalActive,
      totalCompleted,
      averageDuration: avgDuration[0]?.avgDuration || 0,
      byStatus: byStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
    };
  }
}
