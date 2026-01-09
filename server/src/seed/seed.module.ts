import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';

// Schemas
import { User, UserSchema } from '../users/schemas/user.schema';
import { Patient, PatientSchema } from '../patients/schemas/patient.schema';
import { Department, DepartmentSchema } from '../departments/schemas/department.schema';
import { Employee, EmployeeSchema } from '../employees/schemas/employee.schema';
import { Workflow, WorkflowSchema } from '../workflows/schemas/workflow.schema';
import { PatientWorkflow, PatientWorkflowSchema } from '../workflows/schemas/patient-workflow.schema';
import { Task, TaskSchema } from '../tasks/schemas/task.schema';
import { Appointment, AppointmentSchema } from '../appointments/schemas/appointment.schema';
import { ActivityLog, ActivityLogSchema } from '../modules/activity-logs/schemas/activity-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Patient.name, schema: PatientSchema },
      { name: Department.name, schema: DepartmentSchema },
      { name: Employee.name, schema: EmployeeSchema },
      { name: Workflow.name, schema: WorkflowSchema },
      { name: PatientWorkflow.name, schema: PatientWorkflowSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Appointment.name, schema: AppointmentSchema },
      { name: ActivityLog.name, schema: ActivityLogSchema },
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
