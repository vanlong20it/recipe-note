package com.longnguyen.photorecipe

import com.facebook.react.bridge.ReactApplicationContext
import com.google.mediapipe.framework.image.MediaImageBuilder
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.vision.core.ImageProcessingOptions
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.facelandmarker.FaceLandmarker
import com.mrousavy.camera.frameprocessors.Frame
import com.mrousavy.camera.frameprocessors.FrameProcessorPlugin
import com.mrousavy.camera.core.types.Orientation

class MediaPipeFaceLandmarkerPlugin(
  context: ReactApplicationContext,
) : FrameProcessorPlugin() {
  private val landmarker = FaceLandmarker.createFromOptions(
    context,
    FaceLandmarker.FaceLandmarkerOptions.builder()
      .setBaseOptions(
        BaseOptions.builder()
          .setModelAssetPath("face_landmarker.task")
          .build(),
      )
      .setRunningMode(RunningMode.VIDEO)
      .setNumFaces(4)
      .setMinFaceDetectionConfidence(0.5f)
      .setMinFacePresenceConfidence(0.5f)
      .setMinTrackingConfidence(0.5f)
      .build(),
  )

  override fun callback(frame: Frame, params: Map<String, Any>?): Any {
    val rotation = when (frame.orientation.reversed()) {
      Orientation.PORTRAIT -> 0
      Orientation.LANDSCAPE_LEFT -> 90
      Orientation.PORTRAIT_UPSIDE_DOWN -> 180
      Orientation.LANDSCAPE_RIGHT -> 270
    }
    val image = MediaImageBuilder(frame.image).build()
    val processingOptions = ImageProcessingOptions.builder()
      .setRotationDegrees(rotation)
      .build()
    val timestampMs = frame.timestamp / 1_000_000

    try {
      val result = landmarker.detectForVideo(image, processingOptions, timestampMs)
      val quarterTurn = rotation == 90 || rotation == 270
      return FaceLandmarkerResultMapper.toMap(
        result = result,
        width = if (quarterTurn) frame.height else frame.width,
        height = if (quarterTurn) frame.width else frame.height,
        rotationDegrees = rotation,
        mirrored = frame.isMirrored,
        timestampMs = timestampMs,
      )
    } finally {
      image.close()
    }
  }
}
