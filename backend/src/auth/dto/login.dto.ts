import { IsNotEmpty } from 'class-validator';

export class LoginDto {
  @IsNotEmpty() identifier: string; // email ou telefone
  @IsNotEmpty() password: string;
}
