Algoritmo "Soma_dez_numeros"
// Disciplina   : [Linguagem e Lógica de Programação]
// Professor   : Hudson Neves
// Descrição   : Aqui você descreve o que o programa faz! (função)
// Autor(a)    : Luis Eduardo de Sousa
// Data atual  : 11/05/2025
Var
// Seção de Declarações das variáveis 
    i, numero, soma: inteiro

Inicio
// Seção de Comandos, procedimento, funções, operadores, etc... 
    soma := 0
    para i de 1 ate 10 faca
    escreva("Digite o ", i, "º número: ")
    leia(numero)
    soma := soma + numero
    fimpara
    escreval("A soma total é: ", soma)

Fimalgoritmo
