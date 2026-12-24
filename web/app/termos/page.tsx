import type { Metadata } from 'next';
import Link from 'next/link';
import { Contactos, Documento, lerCasa, Lista, type Seccao } from '../../components/documento';

export const metadata: Metadata = { title: 'Termos de Uso | BSN Nolas', description: 'As regras para marcar, cancelar e juntar pontos na BSN Nolas.' };

export default async function Termos() {
  const casa = await lerCasa();
  const seccoes: Seccao[] = [
    { id: 'quem', t: 'Quem somos', c: <><p>Este site é da {casa.nome}, barbearia na Beira, Moçambique. Serve para conhecer os serviços, marcar atendimentos e juntar pontos.</p><p>Ao criar conta ou marcar, aceita estas regras. Se não concordar com elas, pode sempre marcar diretamente na barbearia.</p></> },
    { id: 'conta', t: 'A sua conta', c: <Lista>{[
      'Dê um nome, um email e um telefone verdadeiros. É por eles que o reconhecemos e o contactamos sobre a marcação.',
      'Guarde a senha só para si. O que se fizer na sua conta é da sua responsabilidade, por isso avise-nos logo se achar que alguém entrou nela.',
      'Se tem menos de 18 anos, a conta tem de ser criada com a autorização do seu pai, da sua mãe ou de quem é responsável por si.',
      'Podemos fechar contas usadas para enganar a casa ou outros clientes, como marcações falsas repetidas.',
    ]}</Lista> },
    { id: 'marcar', t: 'Marcar', c: <><p>O site só mostra as horas livres. Ao confirmar, a hora fica reservada para si.</p><p>A marcação aparece como Pendente até a barbearia a confirmar. Se tivermos de a cancelar ou mudar, por doença do barbeiro, por exemplo, falamos consigo para encontrar outra hora.</p></> },
    { id: 'cancelar', t: 'Cancelar ou mudar a hora', c: <><p>Pode cancelar ou reagendar na sua conta, em Marcações, enquanto o atendimento não tiver começado. O site não cobra nada por isso.</p><p>Se já sabe que não vem, cancele o mais cedo que puder, para dar a vez a outra pessoa.</p></> },
    { id: 'precos', t: 'Preços e descontos', c: <><p>Os preços estão em meticais. Vale o preço que viu ao confirmar: se mudarmos a tabela depois, a sua marcação não muda.</p><p>Os descontos têm serviços e datas próprios, e alguns são só para clientes VIP. Se reagendar para um dia em que a promoção já acabou, o preço é calculado de novo.</p></> },
    { id: 'pagar', t: 'Pagar', c: <p>Paga na barbearia, depois do atendimento. O site não recebe pagamentos e nunca lhe pede o número do cartão, nem o PIN do M-Pesa ou do e-Mola. Se alguém lho pedir em nosso nome, não responda e avise-nos.</p> },
    { id: 'pontos', t: 'Pontos e prémios', c: <><p>{casa.pontos ? `Cada atendimento concluído vale ${casa.pontos} pontos.` : 'Os atendimentos concluídos podem valer pontos.'} Trocam-se pelos prémios da página Fidelidade, e os pontos usados saem do saldo no momento da troca.</p><p>Os pontos não se trocam por dinheiro nem passam para outra conta. Podemos mudar os prémios e o número de pontos, mas um prémio que já trocou mantém-se.</p></> },
    { id: 'avaliacoes', t: 'Avaliações', c: <><p>A sua avaliação aparece no site com o seu primeiro nome e a fotografia do seu perfil, se tiver uma. Escreva o que se passou consigo, com respeito.</p><p>Podemos retirar textos com insultos, dados de outras pessoas ou publicidade. Uma crítica séria não é motivo para retirar uma avaliação.</p></> },
    { id: 'site', t: 'O funcionamento do site', c: <><p>Fazemos por ter o site sempre a funcionar, mas pode haver falhas de internet, de energia ou obras no sistema. Se não conseguir marcar, contacte a barbearia.</p><p>Nada nestes termos retira os direitos que a lei moçambicana dá aos consumidores.</p></> },
    { id: 'mudancas', t: 'Se estes termos mudarem', c: <p>A nova versão fica nesta página, com a data. As marcações já feitas seguem as regras do dia em que as fez.</p> },
    { id: 'lei', t: 'Lei e reclamações', c: <><p>Aplica-se a lei de Moçambique. Se algo correr mal, fale primeiro connosco, porque quase tudo se resolve a conversar. Se não chegarmos a acordo, pode recorrer às autoridades de defesa do consumidor ou aos tribunais.</p><p>Os seus dados pessoais são tratados na <Link href="/privacidade" className="link !text-[17px]">Política de Privacidade</Link>.</p></> },
    { id: 'contactos', t: 'Falar connosco', c: <Contactos casa={casa} /> },
  ];
  return <Documento titulo="Termos de Uso" data="23 de dezembro de 2026" seccoes={seccoes} outro={{ href: '/privacidade', t: 'Ler a Política de Privacidade' }}
    resumo={[['Marca e cancela sem custos', 'Pode cancelar ou mudar a hora enquanto o atendimento não começar.'], ['Paga só na barbearia', 'O site nunca pede cartão nem PIN.'], ['O preço fica combinado', 'Vale o que viu ao confirmar a marcação.'], ['Os pontos valem prémios', 'Não se trocam por dinheiro.']]} />;
}
