package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.Attachment;
import com.example.demo.repository.AttachmentRepository;

@Service
public class AttachmentService {

    @Autowired
    private AttachmentRepository repository;

    public List<Attachment> getAllAttachments() {
        return repository.findAll();
    }

    public Attachment getAttachmentById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Attachment createAttachment(Attachment attachment) {
        return repository.save(attachment);
    }

    public Attachment updateAttachment(Long id, Attachment attachment) {

        Attachment existing = repository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setFileUrl(attachment.getFileUrl());
        existing.setFileType(attachment.getFileType());
        existing.setTask(attachment.getTask());

        return repository.save(existing);
    }

    public void deleteAttachment(Long id) {
        repository.deleteById(id);
    }
}