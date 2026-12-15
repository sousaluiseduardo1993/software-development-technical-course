import java.util.Scanner;

public class cap3exe3buscarvalorvetor {
    public static void main(String[] args) {
        // Criando um vetor com 10 números inteiros positivos
        int[] vetor = {5, 12, 7, 23, 9, 15, 31, 4, 18, 21};

        // Criando scanner para leitura do número a ser buscado
        Scanner scanner = new Scanner(System.in);
        System.out.print("Digite um número inteiro positivo para buscar: ");
        int numero = scanner.nextInt();

        // Variável para indicar se o número foi encontrado
        boolean encontrado = false;

        // Percorrendo o vetor para procurar o número
        for (int i = 0; i < vetor.length; i++) {
            if (vetor[i] == numero) {
                System.out.println("Número encontrado no índice: " + i);
                encontrado = true;
                break;
            }
        }

        // Se não encontrou o número
        if (!encontrado) {
            System.out.println("Número não encontrado no vetor.");
        }

        // Fechando o scanner
        scanner.close();
    }
}
