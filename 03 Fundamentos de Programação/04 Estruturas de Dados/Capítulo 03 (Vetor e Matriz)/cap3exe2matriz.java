
public class cap3exe2matriz {
    
    public static void main(String[] args) {
        // Criando a matriz 4x4
        char[][] matriz = {
            {'a', 'b', 'c', 'd'},
            {'e', 'f', 'g', 'h'},
            {'i', 'j', 'k', 'l'},
            {'m', 'n', 'o', 'p'}
        };

        // Exibindo os valores com dois for
        for (int i = 0; i < 4; i++) {             // percorre as linhas
            for (int j = 0; j < 4; j++) {         // percorre as colunas
                System.out.print(matriz[i][j] + " ");
            }
            System.out.println(); // nova linha após cada linha da matriz
        }
    }
}
