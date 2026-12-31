import { ApiProperty, ApiResponse } from '@nestjs/swagger';
class UserRow {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'email' }) email!: string;
  @ApiProperty({ enum: ['ACTIVE', 'LOCKED'] }) status!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}
class Profile extends UserRow {
  @ApiProperty({ enum: ['USER', 'ADMIN'] }) role!: string;
}
export class ProfileResponse {
  @ApiProperty() data!: Profile;
}
class Pagination {
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
  @ApiProperty() totalItems!: number;
  @ApiProperty() totalPages!: number;
}
export class UserListResponse {
  @ApiProperty({ type: [UserRow] }) data!: UserRow[];
  @ApiProperty() meta!: Pagination;
}
class FieldIssue {
  @ApiProperty() field!: string;
  @ApiProperty() message!: string;
}
class ErrorInfo {
  @ApiProperty() code!: string;
  @ApiProperty() message!: string;
  @ApiProperty({ type: [FieldIssue], required: false }) details?: FieldIssue[];
}
class ErrorResponse {
  @ApiProperty() error!: ErrorInfo;
}
export function ApiFailure(status: number, description: string) {
  return ApiResponse({ status, description, type: ErrorResponse });
}
