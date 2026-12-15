package exercicios.data04082025;

import java.util.Scanner;

public class Exercicio {

	public static void main(String[] args) {
		        Scanner scanner = new Scanner(System.in);
		        final int NUM_PRODUTOS = 7;

		        String[] produtos = {
		            "X-Burguer", "X-Salada", "X-Bacon", "Batata Frita",
		            "Refrigerante Lata", "Suco Natural", "Água Mineral"
		        };
		        double[] precos = {10.0, 12.0, 14.0, 8.0, 5.0, 6.0, 3.0};
		        int[] quantidades = new int[NUM_PRODUTOS];

		        System.out.println("=== Cardápio da Lanchonete ===");
		        for (int i = 0; i < NUM_PRODUTOS; i++) {
		            System.out.println((i + 1) + ". " + produtos[i] + " - R$ " + precos[i]);
		        }

		        System.out.println("\nDigite o número do produto para adicionar ao pedido.");
		        System.out.println("Digite 0 para finalizar o pedido.");

		        while (true) {
		            System.out.print("\nEscolha o produto (1 a " + NUM_PRODUTOS + ") ou 0 para finalizar: ");
		            int escolha = scanner.nextInt();

		            if (escolha == 0) break;

		            if (escolha >= 1 && escolha <= NUM_PRODUTOS) {
		                System.out.print("Quantidade de " + produtos[escolha - 1] + ": ");
		                int qtd = scanner.nextInt();
		                if (qtd > 0) {
		                    quantidades[escolha - 1] += qtd;
		                    System.out.println("Adicionado: " + qtd + "x " + produtos[escolha - 1]);
		                } else {
		                    System.out.println("Quantidade inválida.");
		                }
		            } else {
		                System.out.println("Produto inválido. Digite um número entre 1 e " + NUM_PRODUTOS + ".");
		            }
		        }

		        double totalGeral = 0;
		        System.out.println("\n=== Relatório Final do Pedido ===");
		        for (int i = 0; i < NUM_PRODUTOS; i++) {
		            if (quantidades[i] > 0) {
		                double subtotal = precos[i] * quantidades[i];
		                System.out.println(produtos[i] + " - Quantidade: " + quantidades[i] + " - Subtotal: R$ " + subtotal);
		                totalGeral += subtotal;
		            }
		        }

		        if (totalGeral > 0) {
		            System.out.println("Valor total do pedido: R$ " + totalGeral);
		        } else {
		            System.out.println("Nenhum produto foi selecionado.");
		        }

		        scanner.close();
		
	}

}
