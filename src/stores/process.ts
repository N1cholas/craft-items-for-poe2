import { defineStore } from 'pinia'
import type { ProcessStep } from '@/types'
import { ref } from 'vue'

export const useItemProcessStore = defineStore('process', () => {
  const steps = ref<ProcessStep[]>([])

  const addStep = (step: ProcessStep) => {
    steps.value.push(step)
  }

  return { steps, addStep }
})
