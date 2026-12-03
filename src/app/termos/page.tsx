import Link from "next/link";
import { PaginaTexto } from "@/components/pagina-texto";
import { formatarMoeda } from "@/lib/formato";
import { OFERTA } from "@/lib/oferta";

export const metadata = { title: "Termos de uso | Oráculo" };

export default function Termos() {
  return (
    <PaginaTexto titulo="Termos de uso" atualizado="3 de dezembro de 2026">
      <p>Estes termos explicam as regras para usar o Oráculo, um aplicativo de gestão financeira para negócios de comida. Ao criar sua conta, você concorda com eles.</p>

      <h2>1. O que o Oráculo faz</h2>
      <p>O Oráculo ajuda a calcular o custo dos produtos, sugerir preços, registrar pedidos, compras e despesas e mostrar o resultado do negócio. Os números são calculados a partir do que você cadastra. O Oráculo não é um serviço de contabilidade e não substitui o seu contador.</p>

      <h2>2. Sua conta</h2>
      <ul>
        <li>Você precisa ter 18 anos ou mais e informar um e-mail válido.</li>
        <li>Você é responsável por guardar sua senha e por tudo o que for feito na sua conta.</li>
        <li>Cada conta é de um negócio. Os dados cadastrados são seus.</li>
      </ul>

      <h2>3. Teste grátis e assinatura</h2>
      <ul>
        <li>Toda conta nova tem {OFERTA.diasTeste} dias de teste grátis, com tudo liberado e sem cartão.</li>
        <li>Depois do teste, o uso continua mediante assinatura mensal. O preço atual é {formatarMoeda(OFERTA.precoMensalCentavos)} por mês. Clientes fundadores pagam {formatarMoeda(OFERTA.precoFundadorCentavos)} por mês enquanto a assinatura estiver ativa.</li>
        <li>A cobrança é feita por um parceiro de pagamento. O Oráculo não guarda dados do seu cartão.</li>
        <li>Você pode cancelar quando quiser, sem multa. O acesso continua até o fim do período já pago.</li>
        <li>Se mudarmos o preço, avisaremos com pelo menos 30 dias de antecedência.</li>
        <li>Sem pagamento, a conta fica só para consulta e para baixar os dados. Nada é apagado por falta de pagamento antes de 90 dias.</li>
      </ul>

      <h2>4. Uso correto</h2>
      <p>Não é permitido usar o Oráculo para atividades ilegais, tentar acessar dados de outros negócios, sobrecarregar o serviço de propósito ou copiar o aplicativo.</p>

      <h2>5. Disponibilidade</h2>
      <p>Trabalhamos para o Oráculo ficar no ar o tempo todo, mas podem acontecer paradas para manutenção ou por falhas de terceiros. Recomendamos baixar seus dados de tempos em tempos, pelo menu Ajustes.</p>

      <h2>6. Responsabilidade</h2>
      <p>As sugestões de preço e os cálculos dependem das informações que você cadastra. As decisões do negócio são suas. Nossa responsabilidade, em qualquer caso, fica limitada ao valor pago nos últimos 12 meses.</p>

      <h2>7. Encerramento</h2>
      <p>Você pode encerrar sua conta a qualquer momento pedindo pelo suporte. Podemos encerrar contas que descumprirem estes termos, com aviso prévio sempre que possível.</p>

      <h2>8. Privacidade</h2>
      <p>O tratamento dos seus dados segue a <Link href="/privacidade" className="underline">Política de privacidade</Link> e a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>

      <h2>9. Mudanças e foro</h2>
      <p>Podemos atualizar estes termos. Mudanças importantes serão avisadas por e-mail ou dentro do aplicativo. Vale a lei brasileira, e o foro é o do domicílio do cliente.</p>
    </PaginaTexto>
  );
}
