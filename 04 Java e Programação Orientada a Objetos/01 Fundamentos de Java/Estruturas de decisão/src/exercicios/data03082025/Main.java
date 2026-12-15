package exercicios.data03082025;

import java.util.Scanner; // <-- IMPORTAÇÃO NECESSÁRIA

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        
        System.out.println("Digite um número entre 1 e 3: ");
        int numero = scanner.nextInt();
         
        switch (numero) {
        case 1: 
        	System.out.println("Você escolheu UM");
        	break;
        case 2:
        	System.out.println("Você escolheu DOIS");
        	break;
        case 3:
        	System.out.println("Você escolheu TRÊS");
        	break;
        default:
        	System.out.println("Número inválido");
        	break;
        }
        
        scanner.close();
    }
}
