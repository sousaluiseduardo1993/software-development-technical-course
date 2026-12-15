#include <stdio.h>

int main() {
    double num1, num2;
    char operador;

    printf("Digite a operação (ex: 10 + 5): ");
    scanf("%lf %c %lf", &num1, &operador, &num2);

    switch (operador) {
        case '+':
            printf("%.2lf + %.2lf = %.2lf\n", num1, num2, num1 + num2);
            break;
        case '-':
            printf("%.2lf - %.2lf = %.2lf\n", num1, num2, num1 - num2);
            break;
        case '*':
            printf("%.2lf * %.2lf = %.2lf\n", num1, num2, num1 * num2);
            break;
        case '/':
            if (num2 != 0)
                printf("%.2lf / %.2lf = %.2lf\n", num1, num2, num1 / num2);
            else
                printf("Erro: Divisão por zero não é permitida.\n");
            break;
        default:
            printf("Operador inválido.\n");
    }

    return 0;
}
