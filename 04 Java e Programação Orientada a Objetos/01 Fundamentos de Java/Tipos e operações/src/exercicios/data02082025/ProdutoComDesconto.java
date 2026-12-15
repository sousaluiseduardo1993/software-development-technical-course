package exercicios.data02082025;

public class ProdutoComDesconto {

    public static void main(String[] args) {
        double precoOriginal = 1500.00;
        double percentualDesconto = 10.0;

        double valorDesconto = precoOriginal * (percentualDesconto / 100);
        double precoComDesconto = precoOriginal - valorDesconto;

        System.out.printf("Preço original: R$ %.2f%n", precoOriginal);
        System.out.printf("Desconto aplicado: %.2f%%%n", percentualDesconto);
        System.out.printf("Valor do desconto: R$ %.2f%n", valorDesconto);
        System.out.printf("Preço com desconto: R$ %.2f%n", precoComDesconto);
    }
}
