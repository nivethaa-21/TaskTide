package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.demo.model.Attachment;
import com.example.demo.service.AttachmentService;

@RestController
@RequestMapping("/api/attachments")
@CrossOrigin(origins = "*")
public class AttachmentController {

    @Autowired
    private AttachmentService service;

    @GetMapping
    public List<Attachment> getAllAttachments() {
        return service.getAllAttachments();
    }

    @GetMapping("/{id}")
    public Attachment getAttachmentById(@PathVariable Long id) {
        return service.getAttachmentById(id);
    }

    @PostMapping
    public Attachment createAttachment(@RequestBody Attachment attachment) {
        return service.createAttachment(attachment);
    }

    @PutMapping("/{id}")
    public Attachment updateAttachment(@PathVariable Long id,
                                       @RequestBody Attachment attachment) {
        return service.updateAttachment(id, attachment);
    }

    @DeleteMapping("/{id}")
    public void deleteAttachment(@PathVariable Long id) {
        service.deleteAttachment(id);
    }
}