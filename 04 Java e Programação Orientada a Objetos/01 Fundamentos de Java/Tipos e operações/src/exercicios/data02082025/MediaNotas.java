package exercicios.data02082025;

import java.util.Scanner;

public class MediaNotas {

	public static void main(String[] args) {
		Scanner scanner = new Scanner(System.in);

		// Solicita as duas notas decimais ao usuário
		System.out.print("Digite a primeira nota: ");
		double nota1 = scanner.nextDouble();

		System.out.print("Digite a segunda nota: ");
		double nota2 = scanner.nextDouble();

		// Calcula a média
		double media = (nota1 + nota2) / 2;

		// Exibe o resultado
		System.out.printf("A média das notas é: %.2f%n", media);

		scanner.close();
	}
}
