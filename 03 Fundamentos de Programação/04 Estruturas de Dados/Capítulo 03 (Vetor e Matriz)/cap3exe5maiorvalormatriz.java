public class cap3exe5maiorvalormatriz {
    public static void main(String[] args) {
        // Criando uma matriz 5x5
        int[][] matriz = new int[5][5];

        // Preenchendo a matriz com valores inteiros aleatórios entre -50 e 50
        for (int i = 0; i < 5; i++) {
            for (int j = 0; j < 5; j++) {
                matriz[i][j] = (int) (Math.random() * 101) - 50; // valores de -50 a 50
            }
        }

        // Inicializando o maior valor com o primeiro elemento da matriz
        int maior = matriz[0][0];

        // Exibindo a matriz e procurando o maior valor
        System.out.println("Matriz 5x5:");
        for (int i = 0; i < 5; i++) {
            for (int j = 0; j < 5; j++) {
                System.out.print(matriz[i][j] + "\t");

                if (matriz[i][j] > maior) {
                    maior = matriz[i][j];
                }
            }
            System.out.println();
        }

        // Exibindo o maior valor encontrado na matriz
        System.out.println("\nMaior valor da matriz: " + maior);
    }
}
