public class cap3exe4somalinhamatriz {
    public static void main(String[] args) {
        // Criando uma matriz 3x3
        double[][] matriz = new double[3][3];

        // Preenchendo a matriz com valores aleatórios entre 1.0 e 100.0
        for (int i = 0; i < 3; i++) {
            for (int j = 0; j < 3; j++) {
                matriz[i][j] = Math.round((Math.random() * 99 + 1) * 10.0) / 10.0; // arredondado para 1 casa decimal
            }
        }

        // Exibindo a matriz e calculando a soma das linhas
        System.out.println("Matriz 3x3:");
        for (int i = 0; i < 3; i++) {
            double somaLinha = 0;
            for (int j = 0; j < 3; j++) {
                System.out.print(matriz[i][j] + "\t");
                somaLinha += matriz[i][j];
            }
            System.out.println("=> Soma da linha " + (i + 1) + ": " + somaLinha);
        }
    }
}
