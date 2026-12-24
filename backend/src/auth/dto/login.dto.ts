import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// têm de ser texto: um objeto aqui seria lido pela base de dados como um filtro («contas que acabam em…»)
export class LoginDto {
  @IsString({ message: 'Email ou telefone inválido' }) @IsNotEmpty() @MaxLength(150) identifier: string;
  @IsString({ message: 'Senha inválida' }) @IsNotEmpty() @MaxLength(200) password: string;
}
