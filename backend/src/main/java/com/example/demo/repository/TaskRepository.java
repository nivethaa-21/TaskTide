package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Task;
import com.example.demo.model.TaskPriority;
import com.example.demo.model.TaskStatus;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByAssignedToId(Long userId);

    List<Task> findBySprintId(Long sprintId);

    @Query("SELECT t FROM Task t WHERE t.status = :status")
    List<Task> getTasksByStatus(@Param("status") TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.priority = :priority")
    List<Task> getTasksByPriority(@Param("priority") TaskPriority priority);

}