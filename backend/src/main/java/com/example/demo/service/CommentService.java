package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.Comment;
import com.example.demo.repository.CommentRepository;

@Service
public class CommentService {

    @Autowired
    private CommentRepository repository;

    public List<Comment> getAllComments() {
        return repository.findAll();
    }

    public Comment getCommentById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Comment createComment(Comment comment) {
        return repository.save(comment);
    }

    public Comment updateComment(Long id, Comment comment) {

        Comment existing = repository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setContent(comment.getContent());
        existing.setCreatedAt(comment.getCreatedAt());
        existing.setTask(comment.getTask());
        existing.setUser(comment.getUser());

        return repository.save(existing);
    }

    public void deleteComment(Long id) {
        repository.deleteById(id);
    }
}