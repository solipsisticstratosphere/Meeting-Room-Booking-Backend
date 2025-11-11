import { IsString, IsNumber, Min } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(1)
  capacity: number;
}
