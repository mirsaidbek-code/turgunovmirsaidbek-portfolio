import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReorderDto } from '../../common/dto/common.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  BulkUpdateSectionsDto,
  BulkUpdateTranslationsDto,
  CreateContactDto,
  CreateExperienceDto,
  CreateProjectDto,
  CreateServiceDto,
  CreateTechnologyDto,
  UpdateContactDto,
  UpdateExperienceDto,
  UpdateProfileDto,
  UpdateProjectDto,
  UpdateServiceDto,
  UpdateSettingsDto,
  UpdateTechnologyDto,
  UpdateThemeDto,
} from './content.dto';
import { ContentService } from './content.service';

@ApiTags('Admin Profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/profile')
export class AdminProfileController {
  constructor(private readonly service: ContentService) {}

  @Get()
  get() {
    return this.service.getProfile();
  }

  @Put()
  update(@Body() dto: UpdateProfileDto) {
    return this.service.updateProfile(dto);
  }
}

@ApiTags('Admin Technologies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/technologies')
export class AdminTechnologiesController {
  constructor(private readonly service: ContentService) {}

  @Get()
  list() {
    return this.service.listTechnologies();
  }

  @Post()
  create(@Body() dto: CreateTechnologyDto) {
    return this.service.createTechnology(dto);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorderTechnologies(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTechnologyDto) {
    return this.service.updateTechnology(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteTechnology(id);
  }
}

@ApiTags('Admin Experience')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/experience')
export class AdminExperienceController {
  constructor(private readonly service: ContentService) {}

  @Get()
  list() {
    return this.service.listExperience();
  }

  @Post()
  create(@Body() dto: CreateExperienceDto) {
    return this.service.createExperience(dto);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorderExperience(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateExperienceDto) {
    return this.service.updateExperience(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteExperience(id);
  }
}

@ApiTags('Admin Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/projects')
export class AdminProjectsController {
  constructor(private readonly service: ContentService) {}

  @Get()
  list() {
    return this.service.listProjects();
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.service.createProject(dto);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorderProjects(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.updateProject(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteProject(id);
  }
}

@ApiTags('Admin Services')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/services')
export class AdminServicesController {
  constructor(private readonly service: ContentService) {}

  @Get()
  list() {
    return this.service.listServices();
  }

  @Post()
  create(@Body() dto: CreateServiceDto) {
    return this.service.createService(dto);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorderServices(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.service.updateService(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteService(id);
  }
}

@ApiTags('Admin Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin/contacts')
export class AdminContactsController {
  constructor(private readonly service: ContentService) {}

  @Get()
  list() {
    return this.service.listContacts();
  }

  @Post()
  create(@Body() dto: CreateContactDto) {
    return this.service.createContact(dto);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorderContacts(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateContactDto) {
    return this.service.updateContact(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteContact(id);
  }
}

@ApiTags('Admin CMS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminCmsController {
  constructor(private readonly service: ContentService) {}

  @Get('translations')
  listTranslations() {
    return this.service.listTranslations();
  }

  @Put('translations')
  updateTranslations(@Body() dto: BulkUpdateTranslationsDto) {
    return this.service.bulkUpdateTranslations(dto);
  }

  @Get('sections')
  listSections() {
    return this.service.listSections();
  }

  @Put('sections')
  updateSections(@Body() dto: BulkUpdateSectionsDto) {
    return this.service.bulkUpdateSections(dto);
  }

  @Get('theme')
  listThemes() {
    return this.service.listThemes();
  }

  @Put('theme')
  updateTheme(@Body() dto: UpdateThemeDto) {
    return this.service.updateTheme(dto);
  }

  @Post('theme/reset')
  resetThemes() {
    return this.service.resetThemes();
  }

  @Get('settings')
  getSettings() {
    return this.service.getAdminSettings();
  }

  @Put('settings')
  updateSettings(@Body() dto: UpdateSettingsDto) {
    return this.service.updateAdminSettings(dto);
  }

  @Post('settings/test-notification')
  testNotification() {
    return this.service.testNotifications();
  }
}
