"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"; // or 'react-beautiful-dnd'

type Lead = {
  id: string;
  full_name: string;
  school_name: string;
  status: string;
};

type LeadsKanbanBoardProps = {
  leads: Lead[];
  onStatusChange: (leadId: string, newStatus: string) => void;
};

const statusColumns = [
  "New",
  "Contacted",
  "Proposal Sent",
  "Closed - Won",
  "Closed - Lost",
] as const;

export function LeadsKanbanBoard({
  leads,
  onStatusChange,
}: LeadsKanbanBoardProps) {
  const handleOnDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const leadId = result.draggableId;
    const newStatus = result.destination.droppableId;

    if (result.source.droppableId !== newStatus) {
      onStatusChange(leadId, newStatus);
    }
  };

  return (
    <DragDropContext onDragEnd={handleOnDragEnd}>
      <div className="grid grid-cols-5 gap-4">
        {statusColumns.map((status) => (
          <Droppable key={status} droppableId={status}>
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="bg-muted/50 p-3 rounded-lg min-h-[200px]"
              >
                <h3 className="font-bold mb-4">{status}</h3>
                {leads
                  .filter((l) => l.status === status)
                  .map((lead, index) => (
                    <Draggable
                      key={lead.id}
                      draggableId={lead.id}
                      index={index}
                    >
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="p-3 mb-2 bg-card rounded shadow"
                        >
                          <p className="font-semibold">{lead.full_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {lead.school_name}
                          </p>
                        </div>
                      )}
                    </Draggable>
                  ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
