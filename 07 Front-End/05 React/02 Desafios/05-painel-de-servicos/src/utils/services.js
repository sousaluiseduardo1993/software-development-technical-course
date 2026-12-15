import servicesData from '../data/servicesData.js'

const REQUIRED_STRING_FIELDS = ['id', 'titulo', 'descricao']

function assertObject(value, index) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Servico invalido no indice ${index}: esperado objeto.`)
  }
}

function assertRequiredStrings(service, index) {
  for (const fieldName of REQUIRED_STRING_FIELDS) {
    const fieldValue = service[fieldName]
    if (typeof fieldValue !== 'string' || fieldValue.trim().length === 0) {
      throw new Error(
        `Servico invalido no indice ${index}: campo "${fieldName}" obrigatorio.`,
      )
    }
  }
}

function normalizeService(service, index) {
  assertObject(service, index)
  assertRequiredStrings(service, index)

  const ordemIsNumber = Number.isInteger(service.ordem)
  if (service.ordem !== undefined && !ordemIsNumber) {
    throw new Error(`Servico invalido (${service.id}): "ordem" deve ser inteiro.`)
  }

  if (service.ativo !== undefined && typeof service.ativo !== 'boolean') {
    throw new Error(`Servico invalido (${service.id}): "ativo" deve ser boolean.`)
  }

  return {
    id: service.id.trim(),
    titulo: service.titulo.trim(),
    descricao: service.descricao.trim(),
    ordem: ordemIsNumber ? service.ordem : index + 1,
    ativo: service.ativo ?? true,
  }
}

export function normalizeServices(rawServices) {
  if (!Array.isArray(rawServices)) {
    throw new Error('Fonte de servicos invalida: esperado um array.')
  }

  const normalizedServices = rawServices.map((service, index) =>
    normalizeService(service, index),
  )
  const ids = new Set()

  for (const service of normalizedServices) {
    if (ids.has(service.id)) {
      throw new Error(`Servico invalido: id duplicado "${service.id}".`)
    }

    ids.add(service.id)
  }

  return normalizedServices
}

export function getServices(source = servicesData) {
  return normalizeServices(source)
}

export function getActiveServices(source = servicesData) {
  return getServices(source)
    .filter((service) => service.ativo)
    .sort((serviceA, serviceB) => serviceA.ordem - serviceB.ordem)
}
