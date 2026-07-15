package com.longnguyen.photorecipe

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.facelandmarker.FaceLandmarker
import com.google.mediapipe.tasks.vision.facelandmarker.FaceLandmarkerResult
import java.util.concurrent.Executors

class MediaPipeFaceLandmarkerPackage : com.facebook.react.ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
    listOf(MediaPipeFaceLandmarkerModule(context))

  override fun createViewManagers(
    context: ReactApplicationContext,
  ): List<ViewManager<*, *>> = emptyList()
}

class MediaPipeFaceLandmarkerModule(
  private val context: ReactApplicationContext,
) : ReactContextBaseJavaModule(context) {
  private val executor = Executors.newSingleThreadExecutor()
  private var landmarker: FaceLandmarker? = null

  override fun getName() = "MediaPipeFaceLandmarker"

  @ReactMethod
  fun detectImage(uriValue: String, promise: Promise) {
    executor.execute {
      try {
        val bitmap = decodeBitmap(Uri.parse(uriValue))
          ?: throw IllegalArgumentException("The selected image could not be decoded.")
        val image = BitmapImageBuilder(bitmap).build()
        try {
          val result = getLandmarker().detect(image)
          promise.resolve(
            Arguments.makeNativeMap(
              FaceLandmarkerResultMapper.toMap(
                result = result,
                width = bitmap.width,
                height = bitmap.height,
                rotationDegrees = 0,
                mirrored = false,
                timestampMs = 0,
              ),
            ),
          )
        } finally {
          image.close()
          bitmap.recycle()
        }
      } catch (error: Throwable) {
        promise.reject("FACE_DETECTION_FAILED", "Face detection failed.", error)
      }
    }
  }

  @Synchronized
  private fun getLandmarker(): FaceLandmarker {
    landmarker?.let { return it }
    val options = FaceLandmarker.FaceLandmarkerOptions.builder()
      .setBaseOptions(
        BaseOptions.builder()
          .setModelAssetPath("face_landmarker.task")
          .build(),
      )
      .setRunningMode(RunningMode.IMAGE)
      .setNumFaces(4)
      .setMinFaceDetectionConfidence(0.5f)
      .setMinFacePresenceConfidence(0.5f)
      .setMinTrackingConfidence(0.5f)
      .build()
    return FaceLandmarker.createFromOptions(context, options).also { landmarker = it }
  }

  private fun decodeBitmap(uri: Uri): Bitmap? {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      val source = ImageDecoder.createSource(context.contentResolver, uri)
      return ImageDecoder.decodeBitmap(source) { decoder, _, _ ->
        decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
      }
    }
    return context.contentResolver.openInputStream(uri)?.use(BitmapFactory::decodeStream)
  }

  override fun invalidate() {
    landmarker?.close()
    landmarker = null
    executor.shutdown()
    super.invalidate()
  }
}

object FaceLandmarkerResultMapper {
  fun toMap(
    result: FaceLandmarkerResult,
    width: Int,
    height: Int,
    rotationDegrees: Int,
    mirrored: Boolean,
    timestampMs: Long,
  ): HashMap<String, Any> {
    val faces = result.faceLandmarks().map { landmarks ->
      val points = landmarks.map { landmark ->
        hashMapOf<String, Any>(
          "x" to landmark.x().toDouble(),
          "y" to landmark.y().toDouble(),
          "z" to landmark.z().toDouble(),
        )
      }
      val minX = landmarks.minOf { it.x() }.toDouble()
      val minY = landmarks.minOf { it.y() }.toDouble()
      val maxX = landmarks.maxOf { it.x() }.toDouble()
      val maxY = landmarks.maxOf { it.y() }.toDouble()
      hashMapOf<String, Any>(
        "landmarks" to points,
        "boundingBox" to hashMapOf<String, Any>(
          "x" to minX,
          "y" to minY,
          "width" to maxX - minX,
          "height" to maxY - minY,
        ),
      )
    }

    return hashMapOf(
      "faces" to faces,
      "frameWidth" to width,
      "frameHeight" to height,
      "rotationDegrees" to rotationDegrees,
      "mirrored" to mirrored,
      "timestampMs" to timestampMs.toDouble(),
    )
  }
}
