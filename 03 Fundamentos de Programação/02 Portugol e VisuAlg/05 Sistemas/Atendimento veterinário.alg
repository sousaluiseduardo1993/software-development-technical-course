Algoritmo "ControleAtendimentosVeterinarios"
// Disciplina   : Linguagem e Lógica de Programação
// Descrição    : Sistema simples para controle de atendimentos veterinários
// Data atual   : 06/06/2025

Var
    // Dados do Tutor
    NomeTutor       : caractere
    TelefoneTutor   : caractere
    EnderecoTutor   : caractere

    // Controle de quantos animais o tutor possui e resposta para o laço
    ContadorAnimais : inteiro
    Resposta        : caractere

    // Dados dos Animais (até 100 animais por tutor)
    NomeAnimal       : vetor[1..100] de caractere
    EspecieAnimal    : vetor[1..100] de caractere
    RacaAnimal       : vetor[1..100] de caractere
    IdadeAnimal      : vetor[1..100] de real

    // Dados da Consulta
    NomeAnimalConsulta : caractere
    DataConsulta       : caractere
    MotivoConsulta     : caractere
    ObservacoesConsulta: caractere

Inicio
    // ------------------------------------------------------------
    // 1) Cadastro do Tutor
    // ------------------------------------------------------------
    escreval("=== Cadastro de Tutor ===")
    escreva("Digite o nome do tutor: ")
    leia(NomeTutor)
    escreva("Digite o telefone do tutor: ")
    leia(TelefoneTutor)
    escreva("Digite o endereço do tutor: ")
    leia(EnderecoTutor)

    // Inicializa contador de animais cadastrados
    ContadorAnimais <- 0

    // ------------------------------------------------------------
    // 2) Cadastro de um ou mais Animais
    // ------------------------------------------------------------
    escreva("Deseja cadastrar um animal para este tutor? (S/N): ")
    leia(Resposta)

    enquanto (Resposta = "S") ou (Resposta = "s") faca
        ContadorAnimais <- ContadorAnimais + 1

        escreval()
        escreval("--- Cadastro do Animal #", ContadorAnimais, " ---")
        escreva("Digite o nome do animal: ")
        leia(NomeAnimal[ContadorAnimais])
        escreva("Digite a espécie do animal: ")
        leia(EspecieAnimal[ContadorAnimais])
        escreva("Digite a raça do animal: ")
        leia(RacaAnimal[ContadorAnimais])
        escreva("Digite a idade do animal (ex.: 0.5 para 6 meses): ")
        leia(IdadeAnimal[ContadorAnimais])

        // 2.1) Verificar se o animal é filhote
        se IdadeAnimal[ContadorAnimais] < 1 entao
            escreval(">> Recomendação: Agendar vacina obrigatória para este animal.")
        fimse

        escreva("Deseja cadastrar outro animal para este tutor? (S/N): ")
        leia(Resposta)
    fimenquanto

    // ------------------------------------------------------------
    // 3) Verificação de desconto
    // ------------------------------------------------------------
    se ContadorAnimais > 3 entao
        escreval()
        escreval("Atenção: Este tutor possui ", ContadorAnimais, " animais. Aplicar desconto.")
    fimse

    // ------------------------------------------------------------
    // 4) Registro da Consulta
    // ------------------------------------------------------------
    escreval()
    escreval("=== Registro de Consulta Veterinária ===")
    escreva("Digite o nome do animal que será consultado (já cadastrado): ")
    leia(NomeAnimalConsulta)

    escreva("Digite a data da consulta (dd/mm/aaaa): ")
    leia(DataConsulta)
    escreva("Digite o motivo da consulta: ")
    leia(MotivoConsulta)
    escreva("Digite as observações da consulta: ")
    leia(ObservacoesConsulta)

    escreval()
    escreval("Consulta registrada com sucesso para o animal '", NomeAnimalConsulta, "' na data ", DataConsulta, ".")

Fimalgoritmo
