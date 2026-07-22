import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getPropiedades,
  getPropiedad,
  crearPropiedad,
  actualizarPropiedad,
  eliminarPropiedad,
} from '@/services/propiedadService'

const FORM_VACIO = () => ({
  ubicacionID:        '',
  numeroDep:     '',
  metrosCu:       0,
  habitaciones:      0.0,
  rentamensual:        0.0,
  tipo:       '', // departamento | casa | local | penthouse | condominio
  estado:       'disponible', // disponible | rentado | mantenimiento
  inquilinoID: null,
})

export const usePropiedadStore = defineStore('propiedad', () => {

  // ── Estado ────────────────────────────────────────────────────
  const lista          = ref([])
  const seleccionada   = ref(null)
  const form           = ref(FORM_VACIO())
  const modoEdicion    = ref(false)
  const cargando       = ref(false)
  const guardando      = ref(false)
  const eliminando     = ref(false)
  const error          = ref(null)
  const exito          = ref(null)

  // ── Getters ───────────────────────────────────────────────────
  const totalpropiedades = computed(() => lista.value.length)

  // ── Helpers ───────────────────────────────────────────────────
  function _notificar(msg) {
    exito.value = msg
    setTimeout(() => { exito.value = null }, 3500)
  }

  function prepararPayload() {
    return { ...form.value }
  }

  // ── CRUD ──────────────────────────────────────────────────────
  async function cargarLista() {
    cargando.value = true
    error.value    = null
    try {
      lista.value = await getPropiedades()
    } catch (e) {
      error.value = e.message
    } finally {
      cargando.value = false
    }
  }

  function iniciarCrear() {
    form.value         = FORM_VACIO()
    seleccionada.value = null
    modoEdicion.value  = false
    error.value        = null
  }

  async function iniciarEditar(id) {
    error.value = null
    try {
      const data         = await getPropiedad(id)
      form.value         = { ...data }
      seleccionada.value = id
      modoEdicion.value  = true
    } catch (e) {
      error.value = e.message
    }
  }

  async function guardar() {
    guardando.value = true
    error.value     = null
    try {
      const payload = prepararPayload()

      if (modoEdicion.value) {
        const actualizada = await actualizarPropiedad(seleccionada.value, payload)
        const idx = lista.value.findIndex(u => u.id === actualizada.id)
        if (idx !== -1) lista.value[idx] = actualizada
        _notificar('Propiedad actualizada correctamente.')
      } else {
        const nueva = await crearPropiedad(payload)
        lista.value.push(nueva)
        _notificar('Propiedad creada correctamente.')
      }
      iniciarCrear()
      return true //Operación exitosa
    } catch (e) {
      error.value = e.message
      return false
    } finally {
      guardando.value = false
    }
  }

  async function eliminar(id) {
    eliminando.value = true
    error.value      = null
    try {
      await eliminarPropiedad(id)
      lista.value = lista.value.filter(u => u.id !== id)
      if (seleccionada.value === id) iniciarCrear()
      _notificar('Propiedad eliminada correctamente.')
    } catch (e) {
      error.value = e.message
    } finally {
      eliminando.value = false
    }
  }

  return {
    lista, seleccionada, form, modoEdicion,
    cargando, guardando, eliminando,
    error, exito,
    totalpropiedades,
    cargarLista,
    iniciarCrear, iniciarEditar,
    guardar, eliminar,
  }
})