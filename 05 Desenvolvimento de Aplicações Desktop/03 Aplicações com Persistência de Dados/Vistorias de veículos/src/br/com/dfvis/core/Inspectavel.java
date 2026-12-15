package br.com.dfvis.core;

import java.util.List;

/**
 * Interface que define que um objeto pode ser vistoriado.
 * Cada tipo concreto (Carro, Moto) fornece seu próprio checklist.
 */
public interface Inspectavel {
    List<String> obterChecklist();
}
