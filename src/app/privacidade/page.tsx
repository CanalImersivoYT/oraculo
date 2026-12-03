import { PaginaTexto } from "@/components/pagina-texto";

export const metadata = { title: "Privacidade | Oráculo" };

export default function Privacidade() {
  return (
    <PaginaTexto titulo="Política de privacidade" atualizado="3 de dezembro de 2026">
      <p>Esta política explica quais dados o Oráculo guarda, para quê e quais são os seus direitos, de acordo com a Lei Geral de Proteção de Dados (LGPD).</p>

      <h2>1. Dados que guardamos</h2>
      <ul>
        <li><strong>Da sua conta:</strong> e-mail e senha (a senha fica criptografada, nem nós conseguimos ver).</li>
        <li><strong>Do seu negócio:</strong> nome, canais de venda, insumos, produtos, pedidos, compras, despesas e planejamentos que você cadastra.</li>
        <li><strong>De uso:</strong> registros técnicos de acesso (data, hora e endereço IP), exigidos pelo Marco Civil da Internet e usados para segurança.</li>
      </ul>
      <p>Não pedimos dados dos seus clientes finais. Se você escrever algo sobre eles nas observações, isso fica guardado só na sua conta.</p>

      <h2>2. Para que usamos</h2>
      <ul>
        <li>Fazer o aplicativo funcionar e mostrar seus números.</li>
        <li>Enviar e-mails da conta, como confirmação de cadastro e troca de senha.</li>
        <li>Cobrar a assinatura e emitir comprovantes.</li>
        <li>Dar suporte e melhorar o Oráculo, sempre com dados agrupados e sem identificar o seu negócio.</li>
      </ul>
      <p>Não vendemos seus dados e não usamos seus números para anúncios.</p>

      <h2>3. Com quem compartilhamos</h2>
      <p>Só com os serviços necessários para o Oráculo funcionar: hospedagem do aplicativo (Vercel), banco de dados em servidor no Brasil (Supabase), envio de e-mails e o parceiro de pagamento. Todos seguem regras de segurança e só usam os dados para prestar o serviço.</p>

      <h2>4. Segurança</h2>
      <p>A conexão é criptografada e cada negócio só consegue ver os próprios dados, com regras de acesso no próprio banco de dados. Mesmo assim, nenhum sistema é 100% imune: se houver um incidente que afete você, avisaremos.</p>

      <h2>5. Por quanto tempo</h2>
      <p>Enquanto sua conta existir. Se você pedir para encerrar a conta, apagamos os dados do negócio em até 30 dias, guardando apenas o que a lei obriga (como registros de acesso por 6 meses e dados fiscais pelo prazo legal).</p>

      <h2>6. Seus direitos</h2>
      <p>Você pode, a qualquer momento: confirmar quais dados temos, corrigir, baixar uma cópia (em Ajustes, &quot;Baixar meus dados&quot;), pedir a exclusão e tirar consentimentos. Basta falar com a gente pelos contatos abaixo.</p>

      <h2>7. Cookies</h2>
      <p>Usamos apenas cookies necessários para manter você conectado. Não usamos cookies de propaganda.</p>
    </PaginaTexto>
  );
}
