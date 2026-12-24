import type { Metadata } from 'next';
import Link from 'next/link';
import { Contactos, Documento, lerCasa, Lista, type Seccao } from '../../components/documento';

export const metadata: Metadata = { title: 'Política de Privacidade | BSN Nolas', description: 'Que dados a BSN Nolas guarda, para quê, quem os vê e como os pode corrigir ou apagar.' };

const B = ({ children }: { children: React.ReactNode }) => <strong className="font-semibold text-cream">{children}</strong>;

export default async function Privacidade() {
  const casa = await lerCasa();
  const seccoes: Seccao[] = [
    { id: 'quem', t: 'Quem guarda os seus dados', c: <p>A {casa.nome}, na Beira, Moçambique, é responsável pelos dados que deixa neste site. Os contactos estão no fim da página.</p> },
    { id: 'dados', t: 'O que guardamos', c: <Lista>{[
      <><B>Da conta:</B> nome, email, telefone e senha. A senha é guardada cifrada, e ninguém da casa a consegue ler.</>,
      <><B>Se quiser dar:</B> fotografia, data de nascimento e género.</>,
      <><B>Das marcações:</B> serviço, barbeiro, dia, hora, preço, desconto e as notas que escrever.</>,
      <><B>Dos atendimentos:</B> valor pago, forma de pagamento e pontos. Não guardamos números de cartão nem PIN.</>,
      <><B>Das avaliações:</B> as estrelas e o comentário.</>,
    ]}</Lista> },
    { id: 'notas', t: 'Cuidado com o que escreve nas notas', c: <p>As notas da marcação são para o corte, como «prefiro tesoura nos lados». Se tiver uma alergia ou um problema de pele que o barbeiro deva saber, pode escrevê-lo ali, mas também pode dizê-lo só em pessoa.</p> },
    { id: 'para-que', t: 'Para que servem', c: <Lista>{[
      'Reservar a sua hora e falar consigo sobre ela.',
      'Mostrar-lhe as suas marcações, os pontos e os prémios.',
      'Ajudar o barbeiro a lembrar-se do que costuma pedir.',
      'Fazer as contas da casa: pagamentos, comissões e relatórios.',
      'Dar-lhe os parabéns, se nos disser a data de nascimento.',
      'Enviar-lhe um código por email quando pede para recuperar a senha.',
      'Avisá-lo por email sobre as suas marcações, e lembrá-lo na véspera. Pode desligar estes avisos no seu Perfil.',
    ]}</Lista> },
    { id: 'quem-ve', t: 'Quem os vê', c: <><Lista>{[
      <><B>O proprietário</B> vê a sua ficha, as marcações e os pagamentos.</>,
      <><B>O barbeiro</B> com quem marca vê o seu nome, a fotografia, as notas e o que já fez com ele. O site não lhe mostra o seu email nem o telefone.</>,
      <><B>Quem visita o site</B> vê só as avaliações: o seu primeiro nome, a fotografia do seu perfil (se tiver uma), as estrelas, o comentário e a data.</>,
    ]}</Lista><p>Não vendemos nem emprestamos os seus dados a ninguém. Só os entregamos a uma autoridade quando a lei nos obriga.</p></> },
    { id: 'empresas', t: 'Empresas que nos ajudam', c: <><p>Para o site funcionar, alguns dados passam por empresas que trabalham para nós:</p><Lista>{[
      <><B>Brevo</B> entrega os emails: o código de recuperação e os avisos das marcações. Recebe o seu nome, o seu email e o que vem escrito no aviso, como o serviço, o dia e a hora.</>,
      <><B>Cloudflare</B> guarda as fotografias que envia.</>,
      <><B>A empresa que aloja o site</B> guarda a base de dados e pode registar dados técnicos das visitas, como o endereço IP, por segurança.</>,
    ]}</Lista><p>Estas empresas podem ter computadores fora de Moçambique. Ao criar conta, aceita que os seus dados sejam guardados aí para estes fins.</p><p>Se tocar num botão do WhatsApp, do mapa ou das redes sociais, sai do nosso site e passam a valer as regras dessas empresas.</p></> },
    { id: 'navegador', t: 'O que fica no seu telemóvel ou computador', c: <><p>O site não usa publicidade nem segue o que faz noutros sites. Guarda no seu navegador só o que precisa para funcionar:</p><Lista>{[
      'A sua sessão, para não ter de entrar de novo a cada página. Desaparece quando termina a sessão.',
      'O seu email, se deixar ligada a opção «Lembrar o meu email».',
      'A marcação que ficou a meio, se tiver de entrar antes de a acabar.',
    ]}</Lista></> },
    { id: 'tempo', t: 'Durante quanto tempo', c: <p>Guardamos os dados enquanto tiver conta. Quando a apaga, sai logo do sistema tudo o que o identifica. Os serviços feitos e os valores pagos ficam nas contas da casa, sem o seu nome. As cópias de segurança podem guardar os dados antigos mais algum tempo, até serem substituídas.</p> },
    { id: 'direitos', t: 'Os seus direitos', c: <><p>Os dados são seus. Pode, sem pagar:</p><Lista>{[
      'Ver e corrigir o nome, o telefone e a fotografia no seu Perfil.',
      'Apagar a conta no seu Perfil, em «Apagar a conta».',
      'Pedir uma cópia de tudo o que temos sobre si.',
      'Pedir-nos para corrigir ou apagar os seus dados, se não o conseguir fazer sozinho.',
      'Retirar uma autorização que nos deu, ou opor-se a um uso com que não concorda.',
    ]}</Lista><p>Para os pedidos, fale connosco por um dos contactos em baixo. Podemos pedir-lhe que confirme que é o dono da conta. Respondemos no máximo em 20 dias úteis.</p></> },
    { id: 'menores', t: 'Menores de 18 anos', c: <p>A conta de um menor precisa da autorização do pai, da mãe ou de quem é responsável por ele. Se descobrirmos uma conta sem essa autorização, apagamo-la. Se é o caso do seu filho, avise-nos.</p> },
    { id: 'seguranca', t: 'Como os protegemos', c: <p>As senhas são cifradas, cada pessoa da equipa só vê o que lhe cabe e os códigos de recuperação duram 15 minutos. Nenhum sistema é perfeito: se houver uma falha que o possa prejudicar, avisamo-lo e dizemos-lhe o que fazer.</p> },
    { id: 'lei', t: 'A lei e as mudanças a este texto', c: <><p>Seguimos a Constituição da República, a Lei das Transacções Electrónicas (Lei n.º 3/2017) e as regras de protecção de dados que entrarem em vigor em Moçambique.</p><p>Se esta política mudar, a nova versão fica nesta página, com a data. As regras de utilização do site estão nos <Link href="/termos" className="link !text-[17px]">Termos de Uso</Link>.</p></> },
    { id: 'contactos', t: 'Falar connosco', c: <Contactos casa={casa} /> },
  ];
  return <Documento titulo="Política de Privacidade" data="23 de dezembro de 2026" seccoes={seccoes} outro={{ href: '/termos', t: 'Ler os Termos de Uso' }}
    resumo={[['Só guardamos o necessário', 'O que nos dá para marcar, ser atendido e juntar pontos.'], ['Não vendemos os seus dados', 'Nem há publicidade a segui-lo.'], ['O site mostra só o primeiro nome e a foto', 'E apenas se deixar uma avaliação.'], ['Pode apagar a conta', 'No seu Perfil, quando quiser.']]} />;
}
