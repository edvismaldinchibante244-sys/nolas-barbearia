import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

const limpo = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class RegisterDto {
  @Transform(limpo) @IsString() @IsNotEmpty({ message: 'Indique o nome' }) @MaxLength(100, { message: 'O nome é demasiado comprido' }) name: string;
  @Transform(limpo) @IsEmail({}, { message: 'Email inválido' }) @MaxLength(150) email: string;
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value)) @IsString() @Matches(/^\+?\d{2,20}$/, { message: 'Telefone inválido' }) phone: string;
  @IsString() password: string;
}
