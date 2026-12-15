package exercicios.data07082025;

import java.util.Scanner; // <-- Import necessário

public class ExerciciosLacos {

	public static void main(String[] args) {
		int numeroDeDegraus = 0;
		
		Scanner scanner = new Scanner(System.in);
		numeroDeDegraus = scanner.nextInt();
		
		System.out.println("Numero de Degraus subidos: " + numeroDeDegraus);
		scanner.close(); // Boa prática: fechar o Scanner
	}
}
