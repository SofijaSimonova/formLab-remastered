export interface ExerciseListResponse {
    id: string
    name: string
    description: string
    bodyParts: ReferenceResponse[]
    tags: ReferenceResponse[]
    trackingType: ExerciseTrackingType
}

export interface ExerciseResponse {
    id: string
    name: string
    description: string
    instructions: string
    bodyParts: ReferenceResponse[]
    equipment: EquipmentReferenceResponse[]
    trackingType: ExerciseTrackingType
    animationReference: string | null
    focusVariations: ExerciseFocusVariationResponse[]
}

export interface ReferenceResponse {
    id: string
    name: string
}

export interface EquipmentReferenceResponse {
    id: string
    name: string
    modelReference: string | null
}

export interface ExerciseFocusVariationResponse {
    id: string
    exerciseId: string
    focusBodyPartId: string
    name: string
    description: string
    animationReference: string | null
}

export interface ExercisePageResponse {
    content: ExerciseListResponse[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    last: boolean
}

export interface ExerciseAlternativeResponse {
    id: string
    exerciseId: string
    alternativeExerciseId: string
    alternativeExerciseName: string
    reason: string
}

export type ExerciseTrackingType =
    | 'WEIGHT'
    | 'REPS'

export interface ExerciseFormValues {
    name: string
    description: string
    instructions: string
    trackingType: ExerciseTrackingType
    animationReference: string
    bodyPartIds: string[]
    equipmentIds: string[]
    tagIds: string[]
}

export interface CreateExerciseRequest {
    name: string
    description: string
    instructions: string
    trackingType: ExerciseTrackingType
    animationReference: string | null
    bodyPartIds: string[]
    equipmentIds: string[]
    tagIds: string[]
}

export interface UpdateExerciseRequest {
    name: string
    description: string
    instructions: string
    trackingType: ExerciseTrackingType
    animationReference: string | null
    bodyPartIds: string[]
    equipmentIds: string[]
    tagIds: string[]
}

export interface EquipmentResponse {
    id: string
    name: string
}