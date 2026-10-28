import { useState } from 'react'

import type { ReferenceResponse } from '../types/exercise.types'
import { BodyExplorerModel } from './BodyExplorerModel'

interface BodyExplorerProps {
    bodyParts: ReferenceResponse[]
    selectedBodyPartId: string | null
    onSelectBodyPart: (bodyPartId: string) => void
}

export function BodyExplorer({
                                 bodyParts,
                                 selectedBodyPartId,
                                 onSelectBodyPart,
                             }: BodyExplorerProps) {
    const [view, setView] =
        useState<'front' | 'back'>('front')

    return (
        <aside className="exercises-body-explorer">
            <div className="exercises-body-explorer-header">
                <span>BODY EXPLORER</span>

                <div className="exercises-body-explorer-view-toggle">
                    <button
                        type="button"
                        className={
                            view === 'front'
                                ? 'exercises-body-explorer-view-active'
                                : ''
                        }
                        onClick={() => setView('front')}
                    >
                        Front
                    </button>

                    <button
                        type="button"
                        className={
                            view === 'back'
                                ? 'exercises-body-explorer-view-active'
                                : ''
                        }
                        onClick={() => setView('back')}
                    >
                        Back
                    </button>
                </div>
            </div>

            <div className="exercises-body-explorer-model">
                <BodyExplorerModel
                    bodyParts={bodyParts}
                    selectedBodyPartId={selectedBodyPartId}
                    onSelectBodyPart={onSelectBodyPart}
                    view={view}
                />
            </div>
        </aside>
    )
}