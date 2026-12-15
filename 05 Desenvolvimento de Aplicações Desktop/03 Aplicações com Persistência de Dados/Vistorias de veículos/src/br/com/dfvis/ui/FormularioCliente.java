package br.com.dfvis.ui;

import br.com.dfvis.core.Cliente;
import br.com.dfvis.persistencia.ClienteDAO;

import javax.swing.*;
import java.awt.*;
import java.sql.SQLException;

/**
 * Formulário modal para criação de Cliente.
 */
public class FormularioCliente extends JDialog {
    private JTextField tfNome = new JTextField(30);
    private JTextField tfDocumento = new JTextField(20);
    private JTextField tfTelefone = new JTextField(15);
    private JTextField tfEmail = new JTextField(25);
    private ClienteDAO clienteDAO;

    public FormularioCliente(Frame owner, ClienteDAO clienteDAO) {
        super(owner, "Novo Cliente", true);
        this.clienteDAO = clienteDAO;
        setLayout(new BorderLayout());
        JPanel form = new JPanel(new GridLayout(0,2,5,5));
        form.add(new JLabel("Nome:")); form.add(tfNome);
        form.add(new JLabel("Documento:")); form.add(tfDocumento);
        form.add(new JLabel("Telefone:")); form.add(tfTelefone);
        form.add(new JLabel("Email:")); form.add(tfEmail);

        JButton btnSalvar = new JButton("Salvar");
        btnSalvar.addActionListener(e -> salvarCliente());

        add(form, BorderLayout.CENTER);
        add(btnSalvar, BorderLayout.SOUTH);
        pack();
        setLocationRelativeTo(owner);
    }

    private void salvarCliente() {
        try {
            String nome = tfNome.getText().trim();
            if (nome.isEmpty()) { JOptionPane.showMessageDialog(this, "Nome é obrigatório"); return; }

            Cliente cliente = new Cliente(nome, tfDocumento.getText().trim());
            cliente.setTelefone(tfTelefone.getText().trim());
            cliente.setEmail(tfEmail.getText().trim());

            clienteDAO.inserir(cliente);
            JOptionPane.showMessageDialog(this, "Cliente salvo (ID: " + cliente.getId() + ")");
            dispose();
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Erro ao salvar: " + ex.getMessage());
        }
    }
}
