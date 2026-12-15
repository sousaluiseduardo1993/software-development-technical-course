# Relatório de Testes

**Projeto:** Portfólio Profissional — Luis Eduardo  
**Ferramentas:** Vitest 4, Testing Library, user-event e jsdom  
**Data da execução:** 15/12/2026  
**Resultado:** 6 arquivos executados, 18 testes aprovados e nenhuma falha

## Casos automatizados

| ID | Área | Resultado esperado | Status |
| --- | --- | --- | --- |
| CT01 | Perfil | Nome, e-mail, GitHub e URL profissional permanecem corretos. | Aprovado |
| CT02 | Projetos | Há seis projetos, cinco links HTTPS e um destaque. | Aprovado |
| CT03 | Projeto principal | Saúde e Bem-Estar possui contexto, URL, capa, tecnologias e `featured: true` corretos. | Aprovado |
| CT04 | Projeto secundário | Mundo Fitness aparece como referência acadêmica, sem link público. | Aprovado |
| CT05 | Formação | Existem somente três formações, com status Em andamento, Concluído e Finalizando. | Aprovado |
| CT06 | Stack | As tecnologias estão agrupadas em cinco áreas e incluem a stack comprovada pelo PI. | Aprovado |
| CT07 | Card principal | O destaque mostra conteúdo, tecnologias, capa acessível e link externo correto. | Aprovado |
| CT08 | Card secundário | Mundo Fitness carrega a capa com `loading="lazy"` e exibe o aviso de acesso reservado. | Aprovado |
| CT09 | Ordem da página | As seções seguem `Hero → Sobre → Stack → Formação → Cursos → Projetos → Contato`. | Aprovado |
| CT10 | Hierarquia | A página possui `h1` para o nome e headings das principais seções e projetos. | Aprovado |
| CT11 | Foto do perfil | A foto profissional aparece somente no Hero. | Aprovado |
| CT12 | Contato | Telefone, e-mail e GitHub possuem CTAs contextuais e destinos corretos. | Aprovado |
| CT13 | Tema | Os esquemas light/dark usam as cores definidas e variáveis CSS do Material UI. | Aprovado |
| CT14 | Preferência do sistema | A primeira visita respeita a preferência escura do sistema. | Aprovado |
| CT15 | Persistência do tema | A escolha explícita é restaurada, alternada e persistida no `localStorage`. | Aprovado |
| CT16 | Navegação desktop | Há um único link para Projetos e Contato funciona como CTA. | Aprovado |
| CT17 | Navegação mobile | O Drawer abre e fecha por controles com nomes acessíveis. | Aprovado |
| CT18 | Acessibilidade | O skip link aponta para o `main` focalizável da página. | Aprovado |

## Comandos e resultados

```text
npm.cmd run lint
✓ concluído sem erros

npm.cmd run test
✓ 6 arquivos aprovados
✓ 18 testes aprovados

npm.cmd run build
✓ TypeScript e build de produção concluídos
```

O build gerou apenas o aviso informativo do Vite para um chunk JavaScript acima de 500 kB. O aviso não bloqueou a compilação nem alterou o resultado dos testes.

As verificações visuais em diferentes larguras, nos dois temas e com teclado complementam esta suíte automatizada.
