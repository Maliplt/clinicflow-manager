import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/decorators/roles.decorator';
import { WorkflowsService } from './workflows.service';
import {
  CreateWorkflowDto,
  UpdateWorkflowDto,
  CreatePatientWorkflowDto,
  AssignStepDto,
} from './dto/workflow.dto';

@ApiTags('workflows')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workflows')
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  // =============================================
  // Workflow Templates
  // =============================================

  @Post()
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Yeni workflow şablonu oluştur' })
  createWorkflow(@Body() createDto: CreateWorkflowDto) {
    return this.workflowsService.createWorkflow(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Tüm workflow şablonlarını getir' })
  @ApiQuery({ name: 'isActive', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAllWorkflows(
    @Query('isActive') isActive?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workflowsService.findAllWorkflows({
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }

  @Get('default')
  @ApiOperation({ summary: 'Varsayılan workflow şablonunu getir' })
  getDefaultWorkflow() {
    return this.workflowsService.getDefaultWorkflow();
  }

  @Post('seed')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Varsayılan workflow şablonlarını oluştur' })
  seedDefaultWorkflows() {
    return this.workflowsService.seedDefaultWorkflows();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Workflow istatistiklerini getir' })
  getWorkflowStats() {
    return this.workflowsService.getWorkflowStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Workflow şablonunu getir' })
  findWorkflowById(@Param('id') id: string) {
    return this.workflowsService.findWorkflowById(id);
  }

  @Put(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Workflow şablonunu güncelle' })
  updateWorkflow(@Param('id') id: string, @Body() updateDto: UpdateWorkflowDto) {
    return this.workflowsService.updateWorkflow(id, updateDto);
  }

  @Delete(':id')
  @Roles(Role.Admin)
  @ApiOperation({ summary: 'Workflow şablonunu sil' })
  deleteWorkflow(@Param('id') id: string) {
    return this.workflowsService.deleteWorkflow(id);
  }

  // =============================================
  // Patient Workflows
  // =============================================

  @Post('patient')
  @ApiOperation({ summary: 'Hasta için iş akışı başlat' })
  startPatientWorkflow(@Body() createDto: CreatePatientWorkflowDto, @Request() req: any) {
    return this.workflowsService.startPatientWorkflow(createDto, req.user.userId);
  }

  @Get('patient/list')
  @ApiOperation({ summary: 'Hasta iş akışlarını listele' })
  @ApiQuery({ name: 'patientId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'departmentId', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findPatientWorkflows(
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
    @Query('departmentId') departmentId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workflowsService.findPatientWorkflows({
      patientId,
      status,
      departmentId,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }

  @Get('patient/my-assigned')
  @ApiOperation({ summary: 'Bana atanan hasta iş akışlarını getir' })
  getMyAssignedWorkflows(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workflowsService.getMyAssignedWorkflows(req.user.userId, {
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }

  @Get('patient/department/:departmentId')
  @ApiOperation({ summary: 'Departmana ait hasta iş akışlarını getir' })
  getDepartmentWorkflows(
    @Param('departmentId') departmentId: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workflowsService.getDepartmentWorkflows(departmentId, {
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
    });
  }

  @Get('patient/:id')
  @ApiOperation({ summary: 'Hasta iş akışı detayını getir' })
  findPatientWorkflowById(@Param('id') id: string) {
    return this.workflowsService.findPatientWorkflowById(id);
  }

  @Post('patient/:id/assign')
  @ApiOperation({ summary: 'Adıma personel ata' })
  assignStep(@Param('id') id: string, @Body() assignDto: AssignStepDto) {
    return this.workflowsService.assignStep(id, assignDto);
  }

  @Post('patient/:id/accept/:stepOrder')
  @ApiOperation({ summary: 'Adımı kabul et ve başla' })
  acceptStep(
    @Param('id') id: string,
    @Param('stepOrder') stepOrder: string,
    @Request() req: any,
  ) {
    return this.workflowsService.acceptStep(id, parseInt(stepOrder, 10), req.user.userId);
  }

  @Post('patient/:id/complete/:stepOrder')
  @ApiOperation({ summary: 'Adımı tamamla ve sonrakine geç' })
  completeStep(
    @Param('id') id: string,
    @Param('stepOrder') stepOrder: string,
    @Body('notes') notes?: string,
  ) {
    return this.workflowsService.completeStep(id, parseInt(stepOrder, 10), notes);
  }
}
