package exercicios.data05082025;

import java.util.Scanner;

public class Main {

	public static void main(String[] args) {
		// TODO Auto-generated method stub
		Scanner scanner = new Scanner(System.in);
		
		System.out.println("Digite um número: ");
		int numero = scanner.nextInt();
		
		if (numero > 0) {
			System.out.println("Número positivo");
		} else {
			System.out.println("Número negativo");
		}
		
		
	}

}
