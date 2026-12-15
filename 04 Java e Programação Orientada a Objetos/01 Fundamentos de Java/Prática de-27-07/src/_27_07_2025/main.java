package _27_07_2025;

public class main {

	public static void main(String[] args) {
		// TODO Auto-generated method stub
		double soma = 0;
		
		for (double i = 0; i < 35; i ++) {
			soma += 59.90;
		}
		
		System.out.println("O Total em estoque é R$ "+ soma);
		
		if (soma < 150) {
			System.out.println("Seu estoque está muito baixo");
		} else if (soma >= 200) {
			System.out.println("Seu estoque está muito alto!");
		} else {
			System.out.println("Seu estoque está bom");
		}
	}

}
