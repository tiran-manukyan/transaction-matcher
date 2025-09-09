package com.tir.backend.controller;

import com.tir.backend.dto.response.ReconcileResponse;
import com.tir.backend.service.ReconcileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/reconcile")
@RequiredArgsConstructor
public class ReconcileController {

    private final ReconcileService reconcileService;

    @PostMapping
    public ReconcileResponse reconcile(@RequestPart("file1") MultipartFile file1,
                                       @RequestPart("file2") MultipartFile file2) throws Exception {
        return reconcileService.reconcile(file1.getInputStream(), file2.getInputStream());
    }
}
