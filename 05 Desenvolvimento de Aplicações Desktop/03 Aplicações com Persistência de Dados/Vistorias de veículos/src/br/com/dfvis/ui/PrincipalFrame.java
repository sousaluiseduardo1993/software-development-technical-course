package br.com.dfvis.ui;

import br.com.dfvis.persistencia.ClienteDAO;
import br.com.dfvis.core.Cliente;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.sql.SQLException;
import java.util.List;

/**
 * Janela principal do aplicativo Swing — lista de clientes e botão para abrir formulário.
 */
public class PrincipalFrame extends JFrame {
    private JTable tabela;
    private DefaultTableModel modeloTabela;
    private ClienteDAO clienteDAO = new ClienteDAO();

    public PrincipalFrame() {
        setTitle("DF Vistorias - Versão Didática");
        setSize(700, 400);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setLocationRelativeTo(null);

        modeloTabela = new DefaultTableModel(new Object[]{"ID", "Nome", "Documento", "Telefone", "Email"}, 0) {
            public boolean isCellEditable(int row, int column) { return false; }
        };
        tabela = new JTable(modeloTabela);
        atualizarTabela();

        JButton btnNovo = new JButton("Novo Cliente");
        btnNovo.addActionListener(e -> {
            FormularioCliente formulario = new FormularioCliente(this, clienteDAO);
            formulario.setVisible(true);
            atualizarTabela();
        });

        JPanel topo = new JPanel(new FlowLayout(FlowLayout.LEFT));
        topo.add(btnNovo);

        add(topo, BorderLayout.NORTH);
        add(new JScrollPane(tabela), BorderLayout.CENTER);
    }

    private void atualizarTabela() {
        try {
            List<Cliente> clientes = clienteDAO.listarTodos();
            modeloTabela.setRowCount(0);
            for (Cliente c : clientes) {
                modeloTabela.addRow(new Object[]{c.getId(), c.getNome(), c.getDocumento(), c.getTelefone(), c.getEmail()});
            }
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Erro ao carregar clientes: " + ex.getMessage());
        }
    }

    // ponto de entrada (main) para execução do app
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new PrincipalFrame().setVisible(true));
    }
}
